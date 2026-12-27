$0 == "## Domains" { sec = "DOM"; sep = 0; printf "DOM_SEC\034%d\034\034\034\034\n", FNR; next }
$0 == "## Guided Flows" { sec = "FLOW"; sep = 0; printf "FLOW_SEC\034%d\034\034\034\034\n", FNR; next }
/^## / { sec = ""; sep = 0; next }
sec == "FLOW" {
  rest = $0
  while (match(rest, /\]\([^)]+\)/)) {
    tgt = substr(rest, RSTART + 2, RLENGTH - 3)
    rest = substr(rest, RSTART + RLENGTH)
    printf "FLOW_LINK\034%d\034%s\034\034\034\n", FNR, tgt
  }
  next
}
sec == "" || !/^\|/ { sep = 0; next }
is_sep_row($0) { sep = 1; next }
!sep {
  if (sec == "DOM") {
    n = split_row($0, h)
    if (n != 5 || h[1] != "Domain" || h[2] != "Family" || h[3] != "Index" || h[4] != "Slices" || h[5] != "Covers") {
      printf "DOM_HDR\034%d\034\034\034\034\n", FNR
    }
  }
  next
}
sec == "DOM" {
  n = split_row($0, c)
  if (n != 5) { printf "DOM_COLS\034%d\034%d\034\034\034\n", FNR, n; next }
  for (i = 1; i <= 5; i++) if (c[i] == "") printf "DOM_EMPTY\034%d\034%d\034\034\034\n", FNR, i
  dom = (match(c[3], /\]\(([^)#\/]+)\/README\.md\)/) ? substr(c[3], RSTART + 2, RLENGTH - 13) : "")
  printf "DOM_ROW\034%d\034%s\034%s\034%s\034%s\n", FNR, dom, c[1], c[2], (c[4] == "" ? "__NONE__" : c[4])
}
