
const defaultBooks = [
    { id: 1, title: "Five Survive", author: "Holly Jackson", status: "Currently Reading" },
    { id: 2, title: "The Disappearance of Rachel Price", author: "Holly Jackson", status: "Currently Reading" },
    { id: 3, title: "The Fault in Our Stars", author: "John Green", status: "Want to Read" },
    { id: 4, title: "A Good Girl's Guide to Murder", author: "Holly Jackson", status: "Completed" },
    { id: 5, title: "Ikigai", author: "Héctor García", status: "Completed" },
    { id: 6, title: "The Seven Husbands of Evelyn Hugo", author: "Taylor Jenkins Reid", status: "Want to Read" },
    { id: 7, title: "The Silent Patient", author: "Alex Michaelides", status: "Want to Read" },
    { id: 8, title: "The Inheritance Games", author: "Jennifer Lynn Barnes", status: "Want to Read" },
    { id: 9, title: "The Hunger Games", author: "Suzanne Collins", status: "Want to Read" }
];

let savedBooks = localStorage.getItem("myBooks");
let books = savedBooks === null ? defaultBooks : JSON.parse(savedBooks);
let currentFilter = "All";

// SAVE BOOKS
function saveBooks() {
    localStorage.setItem("myBooks", JSON.stringify(books));
    displayBooks();
}

// GET BOOK COVER
async function getBookCover(title, author) {
    try {
        const query = new URLSearchParams({
            title: title,
            author: author,
            limit: 5
        });

        const response = await fetch(
            `https://openlibrary.org/search.json?${query}`
        );

        if (!response.ok) {
            throw new Error(`Open Library error: ${response.status}`);
        }

        const data = await response.json();
        const book = data.docs.find(item => item.cover_i);

        if (!book) return null;

        return `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`;

    } catch (error) {
        console.error("Book cover error:", error);
        return null;
    }
}

// DISPLAY BOOKS
function displayBooks() {
    const container = document.getElementById("bookContainer");

    if (!container) return;

    container.innerHTML = "";

    const filteredBooks = currentFilter === "All"
        ? books
        : books.filter(book => book.status === currentFilter);

    if (filteredBooks.length === 0) {
        container.innerHTML = "<p>No books found. Add a new book! ♡</p>";
    }

    filteredBooks.forEach(book => {
        const card = document.createElement("div");
        card.className = "book-card";

        const cover = document.createElement("div");
        cover.className = "book-cover";

        const coverImage = document.createElement("img");
        coverImage.className = "book-image";
        coverImage.alt = `Cover of ${book.title}`;

        const placeholder = document.createElement("h3");
        placeholder.textContent = book.title;

        cover.append(coverImage, placeholder);

        // SHOW SAVED COVER
        if (book.cover) {
            coverImage.src = book.cover;
            coverImage.style.display = "block";
            placeholder.style.display = "none";
        }

        const title = document.createElement("h3");
        title.textContent = book.title;

        const author = document.createElement("p");
        author.textContent = "By " + book.author;

        const status = document.createElement("span");
        status.className = "status";
        status.textContent = book.status;

        const select = document.createElement("select");

        ["Currently Reading", "Completed", "Want to Read"].forEach(option => {
            const item = document.createElement("option");
            item.value = option;
            item.textContent = option;
            item.selected = book.status === option;
            select.appendChild(item);
        });

        select.addEventListener("change", () => {
            book.status = select.value;
            saveBooks();
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete Book";

        deleteButton.addEventListener("click", () => {
            books = books.filter(item => item.id !== book.id);
            saveBooks();
        });

        card.append(cover, title, author, status, select, deleteButton);
        container.appendChild(card);

        // FETCH COVER IF NOT ALREADY SAVED
        if (!book.cover && !book.coverChecked) {
            book.coverChecked = true;

            getBookCover(book.title, book.author).then(imageUrl => {
                if (imageUrl && card.isConnected) {

                    coverImage.onload = () => {
                        book.cover = imageUrl;
                        coverImage.style.display = "block";
                        placeholder.style.display = "none";

                        localStorage.setItem(
                            "myBooks",
                            JSON.stringify(books)
                        );
                    };

                    coverImage.onerror = () => {
                        coverImage.style.display = "none";
                        placeholder.style.display = "block";
                    };

                    coverImage.src = imageUrl;
                }
            });
        }
    });

    updateStats();
}

// FILTER BOOKS
function filterBooks(filter) {
    currentFilter = filter;
    displayBooks();
}

// UPDATE STATISTICS
function updateStats() {
    document.getElementById("totalBooks").textContent = books.length;

    document.getElementById("completedBooks").textContent =
        books.filter(book => book.status === "Completed").length;

    document.getElementById("readingBooks").textContent =
        books.filter(book => book.status === "Currently Reading").length;
}

// ADD NEW BOOK
const bookForm = document.getElementById("bookForm");

if (bookForm) {
    bookForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const title = document.getElementById("bookTitle").value.trim();
        const author = document.getElementById("bookAuthor").value.trim();
        const status = document.getElementById("bookStatus").value;

        if (!title || !author) return;

        books.push({
            id: Date.now(),
            title,
            author,
            status
        });

        saveBooks();
        this.reset();
    });
}

// FIRST-TIME SETUP
if (savedBooks === null) {
    localStorage.setItem("myBooks", JSON.stringify(books));
}

// INITIAL DISPLAY
displayBooks();
