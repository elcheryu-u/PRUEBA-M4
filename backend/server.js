require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const upload = multer({ dest: 'data/uploads/' });

const entityRoutes = require('./routes/entityRoutes');
const csvRoutes = require('./routes/csvRoutes');
const queriesRoutes = require('./routes/queriesRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes

app.use('/api/entities', entityRoutes);
app.use('/api/csv', upload.single('file'), csvRoutes);
app.use('/api/queries', queriesRoutes);

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));