function next_md_target() {
  while (match(rest, /\]\([^)#][^)]*\)/)) {
    md_target = substr(rest, RSTART + 2, RLENGTH - 3)
    rest = substr(rest, RSTART + RLENGTH)
    sub(/#.*/, "", md_target)
    if (md_target !~ /^(http:\/\/|https:\/\/|mailto:)/ && md_target !~ /<.*>/ && md_target ~ /\.md$/) return 1
  }
  return 0
}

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

emit_md_links {
  rest = $0
  while (next_md_target()) printf "%s\034%d\034%s\n", FILENAME, FNR, md_target
}
