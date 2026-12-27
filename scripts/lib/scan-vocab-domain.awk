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

function flush_domain() {
  if (prev_file == "") return
  if (!has_h1) printf "NO_H1\034%s\0341\034\034\n", prev_file
  if (saw_preset_sec && !saw_preset_row) printf "PRESET_EMPTY_SEC\034%s\0341\034\034\n", prev_file
}

FNR == 1 {
  flush_domain()
  prev_file = FILENAME
  seen_file[FILENAME] = 1
  has_h1 = 0
  prev_h = 0
  in_fence = 0
  in_presets = 0
  sep = 0
  preset_col = 0
  vocab_col = 0
  saw_preset_sec = 0
  saw_preset_row = 0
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
    printf "H1\034%s\034%d\034%s\034\n", FILENAME, FNR, ht
  }
  if (prev_h > 0 && lvl > prev_h + 1) {
    printf "MD001\034%s\034%d\034%d\034%d\n", FILENAME, FNR, prev_h, lvl
  }
  if (lvl == 3 && tolower(ht) ~ /(^|[^[:alnum:]_])(and|or)([^[:alnum:]_]|$)/) {
    printf "H3\034%s\034%d\034%s\034\n", FILENAME, FNR, ht
  }
  prev_h = lvl
  if (lvl == 2) {
    if (ht == "Presets") {
      in_presets = 1
      saw_preset_sec = 1
      preset_col = 0
      vocab_col = 0
    } else {
      in_presets = 0
    }
    sep = 0
  }
  next
}

!/^\|/ { sep = 0; next }
is_sep_row($0) { sep = 1; next }

!sep {
  if (in_presets) {
    n = split_row($0, h)
    for (i = 1; i <= n; i++) {
      if (h[i] == "Preset") preset_col = i
      if (h[i] == "Vocabularies") vocab_col = i
    }
    if (preset_col == 0) preset_col = 1
    if (vocab_col == 0) vocab_col = (n >= 3 ? 2 : n)
  }
  next
}

in_presets {
  n = split_row($0, cols)
  saw_preset_row = 1
  printf "PRESET_ROW\034%s\034%d\034%s\034\n", FILENAME, FNR, (preset_col <= n ? cols[preset_col] : "")
  vocab_cell = (vocab_col <= n ? cols[vocab_col] : "")
  found = 0
  while (match(vocab_cell, /`[^`]+`/)) {
    printf "PRESET_SLUG\034%s\034%d\034%s\034\n", FILENAME, FNR, substr(vocab_cell, RSTART + 1, RLENGTH - 2)
    vocab_cell = substr(vocab_cell, RSTART + RLENGTH)
    found = 1
  }
  if (!found) printf "PRESET_EMPTY\034%s\034%d\034\034\n", FILENAME, FNR
  next
}

{
  n = split_row($0, c)
  if (n != 5) { printf "BAD_COLS\034%s\034%d\034%d\034\n", FILENAME, FNR, n; next }
  for (i = 1; i <= 5; i++) {
    if (c[i] == "") printf "EMPTY_CELL\034%s\034%d\034%d\034\n", FILENAME, FNR, i
  }
  if (c[1] != "" && tolower(c[1]) ~ /(^|[^[:alnum:]_])(and|or)([^[:alnum:]_]|$)/) {
    printf "ROW_TITLE\034%s\034%d\034%s\034\n", FILENAME, FNR, c[1]
  }
  target = ""
  if (match(c[2], /\]\([^)#][^)]*\)/)) {
    target = substr(c[2], RSTART + 2, RLENGTH - 3)
    sub(/#.*/, "", target)
    printf "ROW_FILE\034%s\034%d\034%s\034\n", FILENAME, FNR, target
  } else {
    printf "MISSING_LINK\034%s\034%d\034\034\n", FILENAME, FNR
  }
  if (c[3] != "") {
    ns = split(c[3], sc_arr, ",")
    delete seen_sc
    for (j = 1; j <= ns; j++) {
      tok = sc_arr[j]
      gsub(/^[[:space:]]+|[[:space:]]+$/, "", tok)
      if (tok == "") printf "SCOPE_EMPTY\034%s\034%d\034\034\n", FILENAME, FNR
      else if (tok in seen_sc) printf "SCOPE_DUP\034%s\034%d\034%s\034\n", FILENAME, FNR, tok
      else { seen_sc[tok] = 1; printf "SCOPE_TOK\034%s\034%d\034%s\034\n", FILENAME, FNR, tok }
    }
  }
  rel = c[4]
  found = 0
  while (match(rel, /`[^`]+`/)) {
    printf "REL\034%s\034%d\034%s\034%s\n", FILENAME, FNR, target, substr(rel, RSTART + 1, RLENGTH - 2)
    rel = substr(rel, RSTART + RLENGTH)
    found = 1
  }
  if (!found) printf "REL_EMPTY\034%s\034%d\034%s\034\n", FILENAME, FNR, target
}

END {
  flush_domain()
  for (i = 1; i < ARGC; i++) {
    f = ARGV[i]
    if (f == "" || f == "-" || f ~ /^[A-Za-z_][A-Za-z0-9_]*=/) continue
    if (!(f in seen_file)) printf "NO_H1\034%s\0341\034\034\n", f
  }
}
