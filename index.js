const express = require("express");

const users = require("./MOCK_DATA (2).json");

//read and write files
const fs = require("fs");

const app = express();
// Middleware
app.use(express.json());
app.use((req, res, next) => {
  console.log("hello from middleware 1");
  req.userName = "ellaire.uix";
  next();
});

// Custom Middleware
app.use((req, res, next) => {
  console.log("hello from middleware2", req.userName);
  next();
});

// Logging Middleware
app.use((req, res, next) => {
  fs.appendFile(
    "log.txt",
    `${Date.now()}: ${req.method}: ${req.path} \n`,
    (err, data) => {
      next();
    },
  );
});

// Home
app.get("/", (req, res) => {
  res.send("hello from home page");
});

// About
app.get("/about", (req, res) => {
  res.send("hello from about page");
});

// Get all users (JSON)
app.get("/api/users", (req, res) => {
  fs.readFile("./MOCK_DATA (2).json", "utf-8", (err, data) => {
    if (err) return res.status(500).json({ message: "Failed to read file" });
    const users = JSON.parse(data);
    res.json(users);
  });
});

// Get all users (HTML)
app.get("/users", (req, res) => {
  const html = `
  <div class="user-grid">
    ${users
      .map(
        (u) => `
      <div >
        <div ">
          ${u.first_name[0]}${u.last_name[0]}
        </div>
        <div>
          <h3>${u.first_name} ${u.last_name}</h3>
          <p>Email: ${u.email ?? "N/A"}</p>
          <p>Role: ${u.role ?? "User"}</p>
        </div>
      </div>
    `,
      )
      .join("")}
  </div>
`;

  console.log("hello i am a get request", req.userName);
  res.send(html);
});

// Get user by ID
app.get("/api/users/:id", (req, res) => {
  const id = Number(req.params.id);
  const user = users.find((u) => u.id === id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json(user);
});

// Create user
app.post("/api/users", (req, res) => {
  const body = req.body;

  if (!body.first_name || !body.email) {
    return res.status(400).json({ message: "Missing fields" });
  }

  fs.readFile("./MOCK_DATA (2).json", "utf-8", (err, data) => {
    if (err) {
      return res.status(500).json({ message: "Failed to read file" });
    }

    const users = JSON.parse(data);
    // Generate new ID
    const newId = users.length > 0 ? users[users.length - 1].id + 1 : 1;
    // Create new user object
    const newUser = {
      id: newId,
      ...body,
    };

    users.push(newUser);

    // Write updated users back to file
    fs.writeFile(
      "./MOCK_DATA (2).json",
      JSON.stringify(users, null, 2),
      (err) => {
        if (err) {
          return res.status(500).json({ message: "Failed to save user" });
        }

        res.status(201).json({
          status: "success",
          user: newUser,
        });
      },
    );
  });
});

app.put("/api/users/:id", (req, res) => {
  const id = Number(req.params.id);
  const body = req.body;
  // Find user index
  const userIndex = users.findIndex((u) => u.id === id);

  if (userIndex === -1) {
    return res.status(404).json({ message: "User not found" });
  }

  // Create updated user object
  const updatedUser = {
    id,
    ...body,
  };

  users[userIndex] = updatedUser;
  // Write updated users back to file
  fs.writeFile(
    "./MOCK_DATA (2).json",
    JSON.stringify(users, null, 2),
    (err) => {
      if (err) {
        return res.status(500).json({ status: "error" });
      }

      res.json({
        status: "success",
        user: updatedUser,
      });
    },
  );
});

// Update user
app.patch("/api/users/:id", (req, res) => {
  const id = Number(req.params.id);
  const body = req.body;

  const userIndex = users.findIndex((u) => u.id === id);

  if (userIndex === -1) {
    return res.status(404).json({ message: "User not found" });
  }

  users[userIndex] = { ...users[userIndex], ...body };

  fs.writeFile(
    "./MOCK_DATA (2).json",
    JSON.stringify(users, null, 2),
    (err) => {
      if (err) {
        return res.status(500).json({ status: "error" });
      }
      res.json({
        status: "success",
        user: users[userIndex],
      });
    },
  );
});

// Delete user
app.delete("/api/users/:id", (req, res) => {
  const id = Number(req.params.id);

  const userIndex = users.findIndex((u) => u.id === id);
  // Check if user exists
  if (userIndex === -1) {
    return res.status(404).json({ message: "User not found" });
  }
  // Create a copy of users array
  const newUsers = [...users];

  const deletedUser = newUsers.splice(userIndex, 1);

  fs.writeFile(
    "./MOCK_DATA (2).json",
    //new array without deleted user
    JSON.stringify(newUsers, null, 2),
    (err) => {
      if (err) {
        return res.status(500).json({ status: "error" });
      }
      res.json({
        status: "success",
        deleted: deletedUser[0],
      });
    },
  );
});

app.listen(8000, () => {
  console.log("Server has started on port 8000");
});
