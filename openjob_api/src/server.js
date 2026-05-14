require('dotenv').config();

const express = require('express');
const errorHandler = require('./middlewares/errorHandler');
const usersRouter = require('./routes/users');
const authenticationsRouter = require('./routes/authentications');
const companiesRouter = require('./routes/companies');
const categoriesRouter = require('./routes/categories');
const jobsRouter = require('./routes/jobs');
const applicationsRouter = require('./routes/applications');
const bookmarksRouter = require('./routes/bookmarks');
const documentsRouter = require('./routes/documents');
const profileRouter = require('./routes/profile');
const exportsRouter = require('./routes/exports');

const app = express();

app.use(express.json());

app.use('/users', usersRouter);
app.use('/authentications', authenticationsRouter);
app.use('/companies', companiesRouter);
app.use('/categories', categoriesRouter);
app.use('/jobs', jobsRouter);
app.use('/applications', applicationsRouter);
app.use('/', bookmarksRouter);
app.use('/documents', documentsRouter);
app.use('/profile', profileRouter);
app.use('/exports', exportsRouter);

app.use(errorHandler);

const host = process.env.HOST || 'localhost';
const port = process.env.PORT || 3000;

app.listen(port, host, () => {
  console.log(`Server running on http://${host}:${port}`);
});

module.exports = app;
