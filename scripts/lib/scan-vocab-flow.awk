function split_row(line, out,    row, n, i) {
  row = line
  sub(/[[:space:]]+$/, "", row)
  gsub(/\\\|/, "\035", row)
  sub(/^\|/, "", row)
  sub(/\|$/, "", row)
  n = split(row, out, "|")
  for (i = 1; i <= n; i++) {
    gsub(/^[[:space:]]+|[[:space:]]+$/, "", out[i])
    gsub(/\035/, "|", out[i])
  }
  return n
}

function is_sep_row(line) {
  return line ~ /^\|[[:space:]:-]+(\|[[:space:]:-]+)+\|?[[:space:]]*$/
}

function gfm_anchor(s,    a) {
  a = tolower(s)
  gsub(/^[[:space:]]+|[[:space:]]+$/, "", a)
  gsub(/[^a-z0-9 -]/, "", a)
  gsub(/ /, "-", a)
  return a
}

/^```/ { in_fence = !in_fence; next }
in_fence { next }

/^#{1,6} / {
  match($0, /^#+/)
  lvl = RLENGTH
  ht = substr($0, lvl + 1)
  gsub(/^[[:space:]]+|[[:space:]]+$/, "", ht)
  if (prev_h > 0 && lvl > prev_h + 1) {
    printf "MD001\034%d\034%d\034%d\034\n", FNR, prev_h, lvl
  }
  prev_h = lvl
  if (lvl == 1) {
    if (has_h1) {
      printf "DUP_H1\034%d\034%s\034\034\n", FNR, ht
    } else {
      has_h1 = 1
      cur_arch = ht
      cur_arch_ln = FNR
      stage_count = 0
      table_count = 0
      printf "H1\034%d\034%s\034%s\034\n", FNR, ht, gfm_anchor(ht)
    }
  }
  sep = 0
  next
}

!has_h1 { next }

/^- (\*\*)?Modifier/ {
  if ($0 !~ /^- \*\*Modifier `[^`]+` \(Stages [^)]+\):\*\* .+$/) {
    printf "MOD_FMT\034%d\034%s\034\034\n", FNR, cur_arch
    next
  }
  line = $0
  sub(/^- \*\*Modifier `/, "", line)
  idx = index(line, "` (Stages ")
  label = substr(line, 1, idx - 1)
  rest = substr(line, idx + 10)
  idx2 = index(rest, "):** ")
  ns = split(substr(rest, 1, idx2 - 1), st_arr, ",")
  delete st_seen
  for (i = 1; i <= ns; i++) {
    tok = st_arr[i]
    gsub(/^[[:space:]]+|[[:space:]]+$/, "", tok)
    if (tok !~ /^[0-5]$/ || (tok in st_seen)) {
      printf "MOD_STAGE\034%d\034%s\034%s\034\n", FNR, label, tok
    } else {
      st_seen[tok] = 1
    }
  }
  rem = substr(rest, idx2 + 5)
  lcnt = 0
  while (match(rem, /\[[^]]+\]\([^)]+\)/)) {
    seg = substr(rem, RSTART, RLENGTH)
    split(seg, lp, /\]\(/)
    printf "LINK\034%d\034%s\034%s\034\n", FNR, substr(lp[1], 2), substr(lp[2], 1, length(lp[2]) - 1)
    rem = substr(rem, 1, RSTART - 1) substr(rem, RSTART + RLENGTH)
    lcnt++
  }
  if (lcnt == 0) printf "MOD_NO_LINKS\034%d\034%s\034\034\n", FNR, label
  gsub(/[,;[:space:]]+/, "", rem)
  if (rem != "") printf "MOD_STRAY\034%d\034%s\034%s\034\n", FNR, label, rem
  next
}

!/^\|/ { sep = 0; next }
is_sep_row($0) { sep = 1; next }

!sep {
  n = split_row($0, h)
  if (n != 5 || h[1] != "Stage" || h[2] != "Goal" || h[3] != "Specialist Roles" || h[4] != "Vocabularies" || h[5] != "Exit Gate") {
    printf "TBL_HDR\034%d\034%s\034\034\n", FNR, cur_arch
  }
  if (++table_count > 1) printf "TBL_DUP\034%d\034%s\034\034\n", FNR, cur_arch
  next
}

{
  n = split_row($0, c)
  if (n != 5) {
    printf "TBL_COLS\034%d\034%s\034%d\034\n", FNR, cur_arch, n
    next
  }
  for (i = 1; i <= 5; i++) {
    if (c[i] == "") printf "TBL_EMPTY\034%d\034%s\034%d\034\n", FNR, cur_arch, i
  }
  st = c[1]
  sub(/^\*+/, "", st)
  if (match(st, /^[0-9]+\./)) {
    snum = substr(st, 1, RLENGTH - 1) + 0
    if (snum != stage_count || snum > 5) {
      printf "STAGE_ORDER\034%d\034%s\034%d\034%d\n", FNR, cur_arch, snum, stage_count
    }
    stage_count++
  } else {
    snum = -1
    printf "STAGE_NUM\034%d\034%s\034%s\034\n", FNR, cur_arch, c[1]
  }
  rem = c[4]
  lcnt = 0
  delete lseen
  while (match(rem, /\[[^]]+\]\([^)]+\)/)) {
    seg = substr(rem, RSTART, RLENGTH)
    split(seg, lp, /\]\(/)
    ltxt = substr(lp[1], 2)
    ltgt = substr(lp[2], 1, length(lp[2]) - 1)
    if (ltgt in lseen) printf "STAGE_DUP_LINK\034%d\034%s\034%s\034\n", FNR, cur_arch, ltgt
    else lseen[ltgt] = 1
    printf "LINK\034%d\034%s\034%s\034\n", FNR, ltxt, ltgt
    rem = substr(rem, 1, RSTART - 1) substr(rem, RSTART + RLENGTH)
    lcnt++
  }
  if (lcnt == 0) printf "STAGE_NO_LINKS\034%d\034%s\034%d\034\n", FNR, cur_arch, snum
  else if (lcnt > max_links) printf "STAGE_TOO_MANY\034%d\034%s\034%d\034%d\n", FNR, cur_arch, snum, lcnt
  if (rem ~ /(`|\]\(|\.md)/) printf "STAGE_STRAY\034%d\034%s\034\034\n", FNR, cur_arch
}

END {
  if (!has_h1) printf "NO_H1\0341\034\034\034\n"
  else if (stage_count != 6) printf "ARCH_STAGES\034%d\034%s\034%d\034\n", cur_arch_ln, cur_arch, stage_count
}
