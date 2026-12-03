const noteForm = document.getElementById('noteForm');
const notesList = document.getElementById('notesList');
const searchInput = document.getElementById('searchInput');
const filterStatus = document.getElementById('filterStatus');

// Ambil data catatan dari localStorage browser
let notes = JSON.parse(localStorage.getItem('noteremind_data')) || [];

function saveNotes() {
    localStorage.setItem('noteremind_data', JSON.stringify(notes));
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function getPriorityLabel(priority) {
    if (priority === 'high') return 'Tinggi';
    if (priority === 'medium') return 'Sedang';
    return 'Rendah';
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function renderNotes() {
    const keyword = searchInput.value.toLowerCase();
    const statusFilter = filterStatus.value;
    const now = new Date();

    const filteredNotes = notes.filter(note => {
        const matchesKeyword =
            note.title.toLowerCase().includes(keyword) ||
            note.content.toLowerCase().includes(keyword);

        const matchesStatus =
            statusFilter === 'all' ||
            (statusFilter === 'completed' && note.completed) ||
            (statusFilter === 'active' && !note.completed);

        return matchesKeyword && matchesStatus;
    });

    if (filteredNotes.length === 0) {
        notesList.innerHTML = '<div class="empty-state">Belum ada catatan atau pengingat yang sesuai.</div>';
        return;
    }

    notesList.innerHTML = filteredNotes.map(note => {
        const isOverdue = note.reminderDate && !note.completed && new Date(note.reminderDate) < now;

        return `
            <div class="note-card priority-${note.priority} ${note.completed ? 'completed' : ''}">
                <div>
                    <div class="note-header">
                        <h3 class="note-title">${escapeHtml(note.title)}</h3>
                        <span class="badge badge-${note.priority}">${getPriorityLabel(note.priority)}</span>
                    </div>
                    <p class="note-body">${escapeHtml(note.content)}</p>
                    ${note.reminderDate ? `
                        <div class="note-reminder ${isOverdue ? 'overdue' : ''}">
                            ⏰ ${formatDate(note.reminderDate)} ${isOverdue ? '(Terlewat!)' : ''}
                        </div>
                    ` : ''}
                </div>
                <div class="note-actions">
                    <button class="btn-done" onclick="toggleComplete(${note.id})">
                        ${note.completed ? 'Batal Selesai' : '✓ Selesai'}
                    </button>
                    <button class="btn-delete" onclick="deleteNote(${note.id})">Hapus</button>
                </div>
            </div>
        `;
    }).join('');
}

// Tambah catatan baru
noteForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const title = document.getElementById('title').value.trim();
    const content = document.getElementById('content').value.trim();
    const reminderDate = document.getElementById('reminderDate').value;
    const priority = document.getElementById('priority').value;

    const newNote = {
        id: Date.now(),
        title,
        content,
        reminderDate,
        priority,
        completed: false,
        notified: false
    };

    notes.unshift(newNote);
    saveNotes();
    renderNotes();
    noteForm.reset();
});

// Tandai selesai / belum selesai
function toggleComplete(id) {
    notes = notes.map(note =>
        note.id === id ? { ...note, completed: !note.completed } : note
    );
    saveNotes();
    renderNotes();
}

// Hapus catatan
function deleteNote(id) {
    if (confirm('Yakin ingin menghapus catatan ini?')) {
        notes = notes.filter(note => note.id !== id);
        saveNotes();
        renderNotes();
    }
}

// Cek pengingat setiap 15 detik selama tab terbuka
setInterval(() => {
    const now = new Date();
    let updated = false;

    notes.forEach(note => {
        if (note.reminderDate && !note.completed && !note.notified) {
            if (new Date(note.reminderDate) <= now) {
                alert(`⏰ PENGINGAT: ${note.title}\n\n${note.content}`);
                note.notified = true;
                updated = true;
            }
        }
    });

    if (updated) {
        saveNotes();
        renderNotes();
    }
}, 15000);

searchInput.addEventListener('input', renderNotes);
filterStatus.addEventListener('change', renderNotes);

renderNotes();
