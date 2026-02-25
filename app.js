const express = require('express') // init server through express
const app = express()

app.use(express.json()) // it will read all data in json form

const path = require('path') // importing path function
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')

const dbPath = path.join(__dirname, 'moviesData.db')
let db = null

// init DB and server
const initialzeDBAndServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log('Server running at http://localhost:3000/')
    })
  } catch (error) {
    console.log(`DB error is ${error.message}`)
    process.exit(1)
  }
}

initialzeDBAndServer()
//---API 1-----------------

app.get('/movies/', async (request, response) => {
  const getMoviesQuery = `SELECT movie_name FROM movie ;`
  const movies = await db.all(getMoviesQuery)
  response.send(movies.map(movie => ({movieName: movie.movie_name})))
})

//----API 2----------------

app.post('/movies/', async (request, response) => {
  const {directorId, movieName, leadActor} = request.body
  const addMovieQuery = `
  INSERT INTO 
    movie (director_id,movie_name,lead_actor )
  VALUES
    (${directorId},'${movieName}','${leadActor}') ;`
  await db.run(addMovieQuery)
  response.send('Movie Successfully Added')
})

//------API 3--------------------------------------------

app.get('/movies/:movieId/', async (request, response) => {
  const {movieId} = request.params
  const getMovieIdQuery = `
  SELECT *
  FROM movie
  WHERE movie_id = ${movieId};
  `
  const movie = await db.get(getMovieIdQuery)
  response.send({
    movieId: movie.movie_id,
    directorId: movie.director_id,
    movieName: movie.movie_name,
    leadActor: movie.lead_actor,
  })
})

//API 4-----------------------------------------

app.put('/movies/:movieId/', async (request, response) => {
  const {movieId} = request.params
  const {directorId, movieName, leadActor} = request.body
  const updateMovieQuery = `
  UPDATE movie 
    SET 
      director_id = ${directorId},
      movie_name = '${movieName}',
      lead_actor = '${leadActor}'
    WHERE 
      movie_id = ${movieId};`
  await db.run(updateMovieQuery)
  response.send('Movie Details Updated')
})

//---API 5--------------------------------------
app.delete('/movies/:movieId/', async (request, response) => {
  const {movieId} = request.params
  const deleteMovieQuery = `
  DELETE FROM movie WHERE movie_id = ${movieId};
  `

  await db.run(deleteMovieQuery)
  response.send('Movie Removed')
})
//----API 6 -------

app.get('/directors/', async (request, response) => {
  const getDirectorQuery = `
    select * from director; `
  const directors = await db.all(getDirectorQuery)
  response.send(
    directors.map(director => ({
      directorId: director.director_id,
      directorName: director.director_name,
    })),
  )
})
//---API 7-----------------

app.get('/directors/:directorId/movies/', async (request, response) => {
  const {directorId} = request.params
  const getMoviesQuery = `
    SELECT movie_name FROM movie 
    WHERE director_id = ${directorId};`
  const movies = await db.all(getMoviesQuery)
  response.send(movies.map(movie => ({movieName: movie.movie_name})))
})

module.exports = app
