export function catchCopies(t, fakes) {
  const copied = [];
  const area = { style: {}, setAttribute() {}, select() {} };
  const added = {
    createElement: () => area,
    body: { appendChild() {}, removeChild() {} },
    execCommand: () => copied.push(area.value) > 0,
  };
  Object.assign(fakes.document, added);
  t.after(() => {
    for (const name of Object.keys(added)) delete fakes.document[name];
  });
  return copied;
}
