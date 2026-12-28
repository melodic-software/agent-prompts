BEGIN {
  task_path = "(^|[^[:alnum:]_.-])" task_dir "/[[:alnum:]_*<>%.${}-]+"
  task_template = task_dir "/<task-slug>/(prompt[.]md|harnesses/<harness-slug>[.]md)`"
}

function check_task_path(text,    target) {
  if (starter && FILENAME == task_file) {
    if (text == example) return
    sub(task_template, "", text)
  }
  while (match(text, task_path)) {
    target = substr(text, RSTART, RLENGTH)
    text = substr(text, RSTART + RLENGTH)
    sub(/^.*\//, "", target)
    sub(/[.]$/, "", target)
    if (target == catalog && text !~ /^\//) continue
    print task_check " task reference in " FILENAME ":" FNR " (Fix: keep task paths and verbatim captures in the task catalog)"
    return
  }
}

function check_filler(text,    prose, phrase) {
  if (FILENAME == video_flow && /^\| 1[.] Animatic Pre-Vis \|/) sub(/measured techvis as needed [|]/, "", text)
  text = tolower(text)
  prose = previous " " text
  if (match(prose, filler)) {
    phrase = substr(prose, RSTART, RLENGTH)
    gsub(/^[^[:alnum:]]|[^[:alnum:]]$/, "", phrase)
    print filler_check " vague wording in " FILENAME ":" FNR " (" phrase ") (Fix: state the exact condition or use a direct verb)"
  }
  previous = ""
  if (match(text, /[[:alnum:]_]+[[:space:]]*$/)) previous = substr(text, RSTART)
  if (previous ~ filler) previous = ""
}

function record(sentence,    key, words) {
  key = tolower(sentence)
  gsub(/[,;:]/, " ", key)
  gsub(/[[:space:]]+/, " ", key)
  sub(/^ /, "", key)
  sub(/ $/, "", key)
  if (split(key, words, " ") < minimum) return
  if (!(key in owner)) {
    owner[key] = file
    origin[key] = file ":" start
  } else if (owner[key] != file) {
    print duplicate_check " duplicate rule in " file ":" start " also in " origin[key] " (Fix: keep one canonical copy of this sentence)"
  }
}

function finish() {
  if (pending != "") record(pending)
  pending = ""
}

FNR == 1 {
  finish()
  file = FILENAME
  fence = previous = ""
  compare = (file == root || file == kernel_starter || substr(file, length(prefix) + 1) ~ rule_spoke)
}

{ check_task_path($0) }
starter && file != kernel_starter { next }
{ check_filler($0) }
!compare { next }

/^[[:space:]]*(```|~~~)/ {
  finish()
  marker = substr($0, match($0, /[`~]/), 1)
  if (!fence) fence = marker
  else if (marker == fence) fence = ""
  next
}
fence { next }
/^[[:space:]]*($|#|[|])/ { finish(); next }
{
  if (sub(/^[[:space:]]*([-*+]|[0-9]+[.)])[[:space:]]+/, "")) {
    finish()
    sub(/^[*][*][^*]+:[*][*][[:space:]]+/, "")
  }
  gsub(/[*_`]/, "")
  if (pending == "") start = FNR
  pending = pending " " $0
  while (match(pending, /[.!?]+([[:space:]]+|$)/)) {
    sentence = substr(pending, 1, RSTART - 1)
    pending = substr(pending, RSTART + RLENGTH)
    record(sentence)
    start = FNR
  }
}

END { finish() }
