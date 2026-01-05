import express from "express";
import bodyParser from "body-parser";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, "blogs.json");


app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));


function readBlogs() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([]));
  }

  const data = fs.readFileSync(DATA_FILE, "utf-8");
  return JSON.parse(data);
}

function writeBlogs(blogs) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(blogs, null, 2));
}

function generateId() {
  return Date.now().toString();
}




app.get("/", (req, res) => {
  const blogs = readBlogs();
  res.render("index", { blogs });
});


app.get("/blogs/new", (req, res) => {
  res.render("new");
});


app.post("/blogs", (req, res) => {
  const blogs = readBlogs();
  const { title, content } = req.body;

  blogs.push({
    id: generateId(),
    title,
    content,
    createdAt: new Date().toLocaleString()
  });

  writeBlogs(blogs);
  res.redirect("/");
});


app.get("/blogs/:id", (req, res) => {
  const blogs = readBlogs();
  const blog = blogs.find(b => b.id === req.params.id);

  if (!blog) {
    return res.status(404).send("Blog not found");
  }

  res.render("show", { blog });
});


app.get("/blogs/:id/edit", (req, res) => {
  const blogs = readBlogs();
  const blog = blogs.find(b => b.id === req.params.id);

  if (!blog) {
    return res.status(404).send("Blog not found");
  }

  res.render("edit", { blog });
});


app.post("/blogs/:id/update", (req, res) => {
  const blogs = readBlogs();
  const { title, content } = req.body;

  const index = blogs.findIndex(b => b.id === req.params.id);
  if (index === -1) {
    return res.status(404).send("Blog not found");
  }

  blogs[index].title = title;
  blogs[index].content = content;

  writeBlogs(blogs);
  res.redirect(`/blogs/${req.params.id}`);
});


app.post("/blogs/:id/delete", (req, res) => {
  const blogs = readBlogs();
  const updatedBlogs = blogs.filter(b => b.id !== req.params.id);

  writeBlogs(updatedBlogs);
  res.redirect("/");
});


app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
