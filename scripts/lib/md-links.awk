function next_md_target() {
  while (match(rest, /\]\([^)#][^)]*\)/)) {
    md_target = substr(rest, RSTART + 2, RLENGTH - 3)
    rest = substr(rest, RSTART + RLENGTH)
    sub(/#.*/, "", md_target)
    if (md_target !~ /^(http:\/\/|https:\/\/|mailto:)/ && md_target !~ /<.*>/ && md_target ~ /\.md$/) return 1
  }
  return 0
}

emit_md_links {
  rest = $0
  while (next_md_target()) printf "%s\034%d\034%s\n", FILENAME, FNR, md_target
}
