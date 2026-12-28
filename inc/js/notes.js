// notes.js - Handles Notes App logic for localStorage (title & body)

export function getNotes() {
    return JSON.parse(localStorage.getItem('notes') || '[]');
}

export function saveNotes(notes) {
    localStorage.setItem('notes', JSON.stringify(notes));
}

export function addNote(title, body) {
    if (!title.trim() && !body.trim()) return;
    const notes = getNotes();
    notes.push({ title, body });
    saveNotes(notes);
}

export function deleteNote(idx) {
    const notes = getNotes();
    notes.splice(idx, 1);
    saveNotes(notes);
}

export function deleteAllNotes() {
    localStorage.removeItem('notes');
}

export function renderNotes(listElement) {
    const notes = getNotes();
    listElement.innerHTML = '';
    notes.forEach((note, idx) => {
        const li = document.createElement('li');
        li.innerHTML = `<strong>${note.title}</strong><br>${note.body}`;
        const delBtn = document.createElement('button');
        delBtn.textContent = 'Delete';
        delBtn.style.marginLeft = '10px';
        delBtn.onclick = () => {
            deleteNote(idx);
            renderNotes(listElement);
        };
        li.appendChild(delBtn);
        listElement.appendChild(li);
    });
}
