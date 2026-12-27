function next_md_target() {
  while (match(rest, /\]\([^)#][^)]*\)/)) {
    md_target = substr(rest, RSTART + 2, RLENGTH - 3)
    rest = substr(rest, RSTART + RLENGTH)
    sub(/#.*/, "", md_target)
    if (md_target !~ /^(http:\/\/|https:\/\/|mailto:)/ && md_target !~ /<.*>/ && md_target ~ /\.md$/) return 1
  }
  return 0
}

FNR == 1 {
  in_fence = 0
  in_params = 0
}
/^```/ { in_fence = !in_fence }

{
  if (!in_fence && /^## /) h2[FILENAME]++
  if ($0 == "## Parameters") {
    in_params = 1
  } else if (in_params && /^## /) {
    in_params = 0
  } else if (in_params) {
    printf "P\034%s\034%d\034%s\n", FILENAME, FNR, $0
  }
  ws = $0
  words[FILENAME] += gsub(/[^[:space:]]+/, "&", ws)
  if (!(FILENAME in emdash_hit) && index($0, emdash) > 0) emdash_hit[FILENAME] = 1
  if (!(FILENAME in e2e_hit) && index($0, e2e) > 0) e2e_hit[FILENAME] = 1
  if (!(FILENAME in mg_hit) && index($0, mg) > 0) mg_hit[FILENAME] = 1
  if (index($0, "https://raw.githubusercontent.com/") > 0) {
    printf "U\034%s\034%d\034%s\n", FILENAME, FNR, $0
  }
  rest = $0
  while (next_md_target()) printf "M\034%s\034%d\034%s\n", FILENAME, FNR, md_target
  s = $0
  while (match(s, /`[^`[:space:]]+`/)) {
    t = substr(s, RSTART + 1, RLENGTH - 2)
    s = substr(s, RSTART + RLENGTH)
    sub(/#.*/, "", t)
    if (substr(t, 1, 1) != "/" && t !~ /<.*>/ && t !~ /[^A-Za-z0-9._+\/-]/ && index(t, "/") > 0 && t ~ /\.md$/) {
      printf "B\034%s\034%d\034%s\n", FILENAME, FNR, t
    }
  }
  if (FNR <= toc_max) {
    s = $0
    while ((idx = index(s, toc_pat)) > 0) {
      toc[FILENAME]++
      s = substr(s, idx + length(toc_pat))
    }
  }
}

END {
  for (f in toc) printf "T\034%s\034%d\034\n", f, toc[f]
  for (f in h2) printf "H\034%s\034%d\034\n", f, h2[f]
  for (f in words) printf "W\034%s\034%d\034\n", f, words[f]
  for (f in emdash_hit) printf "E\034%s\0341\034\n", f
  for (f in e2e_hit) printf "D\034%s\0341\034\n", f
  for (f in mg_hit) printf "G\034%s\0341\034\n", f
}
