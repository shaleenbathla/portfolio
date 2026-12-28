import { addNote, renderNotes, deleteAllNotes, getNotes } from './notes.js';

const notesForm = document.getElementById('notes-form');
const noteTitle = document.getElementById('note-title');
const noteBody = document.getElementById('note-body');
const notesList = document.getElementById('notes-list');
const listNotesBtn = document.getElementById('list-notes');
const deleteAllNotesBtn = document.getElementById('delete-all-notes');

if (notesForm && noteTitle && noteBody && notesList && listNotesBtn && deleteAllNotesBtn) {
    let notesVisible = false;
    notesForm.addEventListener('submit', function(e) {
        e.preventDefault();
        addNote(noteTitle.value, noteBody.value);
        noteTitle.value = '';
        noteBody.value = '';
        if (notesVisible) renderNotes(notesList);
    });
    listNotesBtn.addEventListener('click', function() {
        if (!notesVisible) {
            renderNotes(notesList);
            notesList.style.display = '';
            listNotesBtn.textContent = 'Hide Notes';
            notesVisible = true;
        } else {
            notesList.innerHTML = '';
            notesList.style.display = 'none';
            listNotesBtn.textContent = 'List Notes';
            notesVisible = false;
        }
    });
    deleteAllNotesBtn.addEventListener('click', function() {
        deleteAllNotes();
        if (notesVisible) renderNotes(notesList);
    });
    notesList.style.display = 'none';
}
