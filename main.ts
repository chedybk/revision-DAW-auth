import { Note } from "./type"

let token = ""


async function register() {
    const name = document.querySelector<HTMLInputElement>("#register-name")!.value
    const mail = document.querySelector<HTMLInputElement>("#register-mail")!.value
    const password = document.querySelector<HTMLInputElement>("#register-password")!.value

    const response = await fetch("http://localhost:3000/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name, mail: mail, password: password })
    })

    if(response.ok) {
        document.querySelector<HTMLParagraphElement>("#register-message")!.textContent = "Compte créé !"
    } else if(response.status === 409) {
        document.querySelector<HTMLParagraphElement>("#register-message")!.textContent = "Email déjà utilisé"
    }
}


async function login() {
    const mail = document.querySelector<HTMLInputElement>("#login-mail")!.value
    const password = document.querySelector<HTMLInputElement>("#login-password")!.value

    const response = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mail: mail, password: password })
    })

    if(response.ok) {
        const data = await response.json()
        token = data.token
        document.querySelector<HTMLParagraphElement>("#login-message")!.textContent = "Connecté !"
        document.querySelector<HTMLDivElement>("#notes-section")!.style.display = "block"
        displayNotes()
    } else {
        document.querySelector<HTMLParagraphElement>("#login-message")!.textContent = "Identifiants incorrects"
    }
}


async function fetchNotes() {
    const response = await fetch("http://localhost:3000/notes", {
        headers: { "Authorization": "Bearer " + token }
    })
    if(response.ok) {
        const notes: Note[] = await response.json()
        return notes
    }
}

async function displayNotes() {
    const notes = await fetchNotes()
    if(notes) {
        document.querySelector<HTMLUListElement>("#notes-list")!.textContent = ""
        for(const note of notes) {
            const item = document.createElement("li")
            item.textContent = note.title + " - " + note.content
            document.querySelector<HTMLUListElement>("#notes-list")!.appendChild(item)
        }
    }
}

async function addNote() {
    const title = document.querySelector<HTMLInputElement>("#note-title")!.value
    const content = document.querySelector<HTMLInputElement>("#note-content")!.value

    const response = await fetch("http://localhost:3000/notes", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
        },
        body: JSON.stringify({ title: title, content: content })
    })

    if(response.ok) {
        document.querySelector<HTMLInputElement>("#note-title")!.value = ""
        document.querySelector<HTMLInputElement>("#note-content")!.value = ""
        displayNotes()
    }
}


document.querySelector<HTMLButtonElement>("#register-btn")?.addEventListener("click", () => {
    register()
})

document.querySelector<HTMLButtonElement>("#login-btn")?.addEventListener("click", () => {
    login()
})

document.querySelector<HTMLButtonElement>("#note-btn")?.addEventListener("click", () => {
    addNote()
})