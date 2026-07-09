const express = require('express');
const mysql = require('mysql2');
const multer = require('multer');
const app = express();

// Set up multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/images'); // Directory to save uploaded files
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  }
});
const upload = multer({ storage: storage });

// Create MySQL connection
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'RP738964$',   
  database: 'c237_studentlistapp'
});

connection.connect((err) => {
  if (err) {
    console.error('Error connecting to MySQL:', err);
    return;
  }
  console.log('Connected to MySQL database');
});

// Set up view engine
app.set('view engine', 'ejs');
// enable static files
app.use(express.static('public'));
// enable form processing
app.use(express.urlencoded({
  extended: false
}));

// Define routes

// Display all students
app.get('/', (req, res) => {
  const sql = 'SELECT * FROM student';
  connection.query(sql, (error, results) => {
    if (error) {
      console.error('Database query error:', error.message);
      return res.send('Error Retrieving students');
    }
    res.render('index', { students: results });
  });
});

// Display one student by id
app.get('/student/:id', (req, res) => {
  const studentId = req.params.id;
  const sql = 'SELECT * FROM student WHERE studentId = ?';
  connection.query(sql, [studentId], (error, results) => {
    if (error) {
      console.error('Database query error:', error.message);
      return res.send('Error Retrieving student by ID');
    }
    if (results.length > 0) {
      res.render('student', { student: results[0] });
    } else {
      res.send('Student not found');
    }
  });
});

// Display the add student form
app.get('/addStudent', (req, res) => {
  res.render('addStudent');
});

// Handle add student form submission
app.post('/addStudent', upload.single('image'), (req, res) => {
  const { name, dob, contact } = req.body;
  let image;
  if (req.file) {
    image = req.file.filename; // Save only the filename
  } else {
    image = null;
  }
  const sql = 'INSERT INTO student (name, dob, contact, image) VALUES (?, ?, ?, ?)';
  connection.query(sql, [name, dob, contact, image], (error, results) => {
    if (error) {
      console.error('Error adding student:', error);
      res.send('Error adding student');
    } else {
      res.redirect('/');
    }
  });
});

// Display the edit student form with current data
app.get('/editStudent/:id', (req, res) => {
  const studentId = req.params.id;
  const sql = 'SELECT * FROM student WHERE studentId = ?';
  connection.query(sql, [studentId], (error, results) => {
    if (error) {
      console.error('Database query error:', error.message);
      return res.send('Error retrieving student by ID');
    }
    if (results.length > 0) {
      res.render('editStudent', { student: results[0] });
    } else {
      res.send('Student not found');
    }
  });
});

// Handle edit student form submission
app.post('/editStudent/:id', upload.single('image'), (req, res) => {
  const studentId = req.params.id;
  const { name, dob, contact } = req.body;
  let image = req.body.currentImage; // retrieve current image filename
  if (req.file) { // if new image is uploaded
    image = req.file.filename; // set image to be new image filename
  }
  const sql = 'UPDATE student SET name = ?, dob = ?, contact = ?, image = ? WHERE studentId = ?';
  connection.query(sql, [name, dob, contact, image, studentId], (error, results) => {
    if (error) {
      console.error('Error updating student:', error);
      res.send('Error updating student');
    } else {
      res.redirect('/');
    }
  });
});

// Handle delete student
app.get('/deleteStudent/:id', (req, res) => {
  const studentId = req.params.id;
  const sql = 'DELETE FROM student WHERE studentId = ?';
  connection.query(sql, [studentId], (error, results) => {
    if (error) {
      console.error('Error deleting student:', error);
      res.send('Error deleting student');
    } else {
      res.redirect('/');
    }
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port http://localhost:${PORT}`));