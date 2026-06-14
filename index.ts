import Fastify from "fastify"
import cors from "@fastify/cors"
import Sqlite3 from "better-sqlite3"
import JWT from "jsonwebtoken"

const SECRET_KEY = "ma_cle_secrete"

const db =  Sqlite3("C:/Users/Chedy/Desktop/notes-app/api/database/notes.sqlite")
db.exec(`
    Create table if not exists user(
    id integer primary key autoincrement,
    name text not null,
    mail text not null unique,
    password text not null);

    create table if not exists note(
    id integer primary key autoincrement,
    title text not null,
    content text not null,
    user_id integer not null,
    foreign key (user_id) references user(id)
    );
`)

const fastify = Fastify()
fastify.register(cors);


fastify.post("/register",(request, reply) => {
    const {name, mail, password } = request.body as {name: string, mail: string, password: string };
    const  checkQuery = db.prepare("select * from user where mail= ?")
    const existingUser = checkQuery.get(mail);
    if (existingUser){
        reply.code(409).send({ message: "Email déjà utilisé" })
        return
    }

    const query = db.prepare("insert into user (name, mail, password) Values (?, ?, ?)")
    query.run(name, mail, password)
    reply.code(201).send({message : "compte créé"})
})





fastify.post("/login", (request, reply) => {
    const {mail, password} = request.body as {mail : string, password:string};
    const query = db.prepare("SELECT * FROM user WHERE mail = ? AND password = ?")
        const user = query.get(mail, password) as { id: number, name: string, mail: string } | undefined
        
        if(!user) {
            reply.code(404).send({ message: "Identifiants incorrects" })
            return
        }

        const token = JWT.sign({ id: user.id, name: user.name }, SECRET_KEY)
        reply.send({ token: token })
})

fastify.get("/notes", (request, reply) => {
        const authorization = request.headers.authorization
        if(!authorization) {
            reply.code(401).send({ message: "Token manquant" })
            return
        }

        const token = authorization.replace("Bearer ", "")
        const payload = JWT.verify(token, SECRET_KEY) as { id: number, name: string }

        const query = db.prepare("SELECT * FROM note WHERE user_id = ?")
        const notes = query.all(payload.id)
        reply.send(notes)
    })

fastify.post("/notes", (request, reply) => {
    const authorization = request.headers.authorization
    if(!authorization) {
        reply.code(401).send({ message: "Token manquant" })
        return
    }

    const token = authorization.replace("Bearer ", "")
    const payload = JWT.verify(token, SECRET_KEY) as { id: number, name: string }

    const { title, content } = request.body as { title: string, content: string }
    const query = db.prepare("INSERT INTO note (title, content, user_id) VALUES (?, ?, ?)")
    query.run(title, content, payload.id)
    reply.code(201).send()
})

fastify.listen({ port: 3000 })