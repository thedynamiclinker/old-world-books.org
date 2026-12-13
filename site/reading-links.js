const movedReadingAnchors = new Set(["#hello-world", "#munus", "#sumerian-dog-joke"]);
const { hash, search } = window.location;
if (movedReadingAnchors.has(hash)) {
  window.location.replace("hello-world/" + search + hash);
}
