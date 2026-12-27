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

/^```/ { in_fence = !in_fence; next }
in_fence { next }

/^#{1,6} / {
  match($0, /^#+/)
  lvl = RLENGTH
  ht = substr($0, lvl + 1)
  gsub(/^[[:space:]]+|[[:space:]]+$/, "", ht)
  if (lvl == 1 && !has_h1) {
    has_h1 = 1
    printf "H1\034%d\034%s\034\034\n", FNR, ht
  }
  if (prev_h > 0 && lvl > prev_h + 1) {
    printf "MD001\034%d\034%d\034%d\034\n", FNR, prev_h, lvl
  }
  prev_h = lvl
  sep = 0
  next
}

!/^\|/ { sep = 0; next }
is_sep_row($0) { sep = 1; next }

!sep {
  n = split_row($0, h)
  if (n != 4 || h[1] != "Archetype" || h[2] != "File" || h[3] != "Stages" || h[4] != "Best For") {
    printf "HDR\034%d\034\034\034\n", FNR
  }
  next
}

{
  n = split_row($0, c)
  if (n != 4) {
    printf "COLS\034%d\034%d\034\034\n", FNR, n
    next
  }
  for (i = 1; i <= 4; i++) {
    if (c[i] == "") printf "EMPTY\034%d\034%d\034\034\n", FNR, i
  }
  slug = ""
  if (match(c[2], /^\[([^]]+)\]\(([^)#\/]+)\.md\)$/)) {
    split(c[2], p, /\]\(/)
    ltxt = substr(p[1], 2)
    ltgt = substr(p[2], 1, length(p[2]) - 1)
    if (ltxt == ltgt) slug = substr(ltgt, 1, length(ltgt) - 3)
  }
  if (slug == "") {
    printf "BAD_LINK\034%d\034%s\034\034\n", FNR, c[1]
    next
  }
  if (c[3] != "6") printf "BAD_STAGES\034%d\034%s\034\034\n", FNR, c[3]
  printf "ROW\034%d\034%s\034%s\034\n", FNR, c[1], slug
}

END {
  if (!has_h1) printf "NO_H1\0341\034\034\034\n"
}
