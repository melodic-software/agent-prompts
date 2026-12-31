BEGIN {
  utf8_byte_mode = (length("\342\200\223") > 1)
  utf8_cont_re = "[\200-\277]"
  h2_ampersand = "&"
}

function flush_slice() {
  if (prev_file == "") return
  if (prev_lines > max_lines) printf "LINES\034%s\034%d\034\034\034\n", prev_file, prev_lines
  if (!has_h1) printf "NO_H1\034%s\0341\034\034\034\n", prev_file
  if (!has_terms) printf "NO_TERMS\034%s\0341\034\034\034\n", prev_file
}

FNR == 1 {
  flush_slice()
  prev_file = FILENAME
  prev_lines = 0
  has_h1 = 0
  has_terms = 0
  prev_h = 0
}

{ prev_lines = FNR }

/^#{1,6} / {
  match($0, /^#+/)
  lvl = RLENGTH
  ht = substr($0, lvl + 1)
  gsub(/^[[:space:]]+|[[:space:]]+$/, "", ht)
  if (lvl == 1 && !has_h1) {
    has_h1 = 1
    if (tolower(ht) ~ /(^|[^[:alnum:]_])(and|or)([^[:alnum:]_]|$)/) {
      printf "SLICE_H1\034%s\034%d\034%s\034\034\n", FILENAME, FNR, ht
    }
  } else if (lvl == 2) {
    if (index(ht, h2_ampersand)) {
      printf "SLICE_H2_AMPERSAND\034%s\034%d\034%s\034\034\n", FILENAME, FNR, ht
    } else if (tolower(ht) ~ /(^|[^[:alnum:]_])(and|or)([^[:alnum:]_]|$)/) {
      printf "SLICE_H2\034%s\034%d\034%s\034\034\n", FILENAME, FNR, ht
    }
  } else if (lvl >= 3) {
    printf "SLICE_H3\034%s\034%d\034%d\034%s\034\n", FILENAME, FNR, lvl, ht
  }
  if (prev_h > 0 && lvl > prev_h + 1) {
    printf "SLICE_MD001\034%s\034%d\034%d\034%d\034\n", FILENAME, FNR, prev_h, lvl
  }
  prev_h = lvl
  next
}

NF && (prev_h < 2 || !/^[-*][[:space:]]+[^[:space:]]/) {
  printf "SLICE_STRAY\034%s\034%d\034%s\034\034\n", FILENAME, FNR, $0
}

/^[-*][[:space:]]+/ {
  has_terms = 1
  body = $0
  sub(/^[-*][[:space:]]+/, "", body)
  sub(/[[:space:]]+$/, "", body)
  norm = body
  gsub(/[[:space:]]+/, " ", norm)
  key = tolower(norm)
  if (key == "") next
  dup_exact = 0
  if (key in first_file) {
    dup_exact = 1
    printf "DUP_BULLET\034%s\034%d\034%s\034%d\034%s\n", FILENAME, FNR, first_file[key], first_ln[key], norm
  } else {
    first_file[key] = FILENAME
    first_ln[key] = FNR
  }
  valid_lead = 1
  is_glossed = 0
  lead = norm
  if (index(body, "`") > 0 || index(body, "(") > 0 || index(body, ")") > 0) {
    blen = length(body)
    in_bt = 0
    depth = 0
    bad_nested = 0
    groups = 0
    open_pos = 0
    close_pos = 0
    for (i = 1; i <= blen; i++) {
      ch = substr(body, i, 1)
      if (ch == "`") { in_bt = !in_bt; continue }
      if (in_bt) continue
      if (ch == "(") {
        depth++
        if (depth == 1) { groups++; open_pos = i }
        else { bad_nested = 1 }
      } else if (ch == ")") {
        depth--
        if (depth < 0) { bad_nested = 1 }
        else if (depth == 0) { close_pos = i }
      }
    }
    if (in_bt) {
      valid_lead = 0
      printf "BULLET_BACKTICK\034%s\034%d\034%s\034\034\n", FILENAME, FNR, norm
    } else if (bad_nested || depth != 0) {
      valid_lead = 0
      printf "BULLET_PAREN_NESTED\034%s\034%d\034%s\034\034\n", FILENAME, FNR, norm
    } else if (groups > 1) {
      valid_lead = 0
      printf "BULLET_PAREN_MULTI\034%s\034%d\034%d\034%s\034\n", FILENAME, FNR, groups, norm
    } else if (groups == 1) {
      gloss = substr(body, open_pos + 1, close_pos - open_pos - 1)
      if (utf8_byte_mode) {
        g = gloss
        gsub(utf8_cont_re, "", g)
        glen = length(g)
      } else {
        glen = length(gloss)
      }
      if (close_pos != blen || open_pos <= 1 || substr(body, open_pos - 1, 1) !~ /[[:space:]]/ || gloss ~ /^[[:space:]]*$/) {
        valid_lead = 0
        printf "BULLET_PAREN_MID\034%s\034%d\034%s\034\034\n", FILENAME, FNR, norm
      } else {
        is_glossed = 1
        lead = substr(body, 1, open_pos - 1)
        sub(/[[:space:]]+$/, "", lead)
        gsub(/[[:space:]]+/, " ", lead)
        if (max_gloss_chars > 0 && glen > max_gloss_chars) {
          printf "BULLET_GLOSS_LEN\034%s\034%d\034%d\034%s\034\n", FILENAME, FNR, glen, norm
        } else if (gloss !~ /[[:space:]]/ && gloss ~ /^[A-Za-z0-9][A-Za-z0-9\/+-]{0,11}$/ && gloss ~ /[A-Z].*[A-Z0-9]|[0-9].*[A-Z]|[a-z][A-Z]/) {
          printf "BULLET_GLOSS_ACRONYM\034%s\034%d\034%s\034%s\034\n", FILENAME, FNR, gloss, norm
        }
      }
    }
  }
  if (valid_lead && !dup_exact) {
    lead_key = tolower(lead)
    if (lead_key != "") {
      if (is_glossed) {
        if (lead_key in first_bare_file) {
          printf "DUP_BULLET_BARE_LEAD\034%s\034%d\034%s\034%d\034%s\n", FILENAME, FNR, first_bare_file[lead_key], first_bare_ln[lead_key], lead
        }
        if (lead_key in first_glossed_file) {
          printf "DUP_BULLET_GLOSSED_LEAD\034%s\034%d\034%s\034%d\034%s\n", FILENAME, FNR, first_glossed_file[lead_key], first_glossed_ln[lead_key], lead
        } else {
          first_glossed_file[lead_key] = FILENAME
          first_glossed_ln[lead_key] = FNR
        }
      } else {
        if (lead_key in first_glossed_file) {
          printf "DUP_BULLET_BARE_LEAD\034%s\034%d\034%s\034%d\034%s\n", FILENAME, FNR, first_glossed_file[lead_key], first_glossed_ln[lead_key], lead
        }
        if (!(lead_key in first_bare_file)) {
          first_bare_file[lead_key] = FILENAME
          first_bare_ln[lead_key] = FNR
        }
      }
    }
  }
}

END { flush_slice() }
