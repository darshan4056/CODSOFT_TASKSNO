
const blogs = [
    {
        id: 1,
        title: "The Future of Artificial Intelligence",
        category: "Technology",
        date: "December 10, 2026",
        image: "images/ai.jpg",
        excerpt: "Discover how artificial intelligence is changing our everyday lives.",
        content: [
            "Artificial Intelligence is becoming an important part of modern technology. It helps people complete tasks faster and solve complex problems.",
            "AI is used in healthcare, education, business and communication. It continues to create new opportunities for innovation.",
            "In the future, AI will play an even bigger role in how people work, learn and interact with technology."
        ]
    },
    {
        id: 2,
        title: "Getting Started with Web Development",
        category: "Programming",
        date: "December 8, 2026",
        image: "images/coding.jpg",
        excerpt: "Learn the basics of HTML, CSS and JavaScript.",
        content: [
            "Web development is the process of creating websites and web applications.",
            "HTML provides the structure, CSS adds styling and JavaScript makes websites interactive.",
            "Start with small projects and practise regularly to improve your web development skills."
        ]
    },
    {
        id: 3,
        title: "Modern UI/UX Design Principles",
        category: "Design",
        date: "December 5, 2026",
        image: "images/design.jpg",
        excerpt: "Explore the principles behind clean and user-friendly designs.",
        content: [
            "UI design focuses on the appearance of a digital product, while UX design focuses on the overall user experience.",
            "Good design should be simple, consistent and easy to understand.",
            "Designers use research, wireframes and prototypes to create useful digital experiences."
        ]
    },
    {
        id: 4,
        title: "Technology Trends to Watch",
        category: "Technology",
        date: "December 2, 2026",
        image: "images/technology.jpg",
        excerpt: "Explore some exciting developments in modern technology.",
        content: [
            "Technology is developing quickly and changing the way people live.",
            "Artificial intelligence, cloud computing and automation are important areas of innovation.",
            "Learning about new technologies helps people understand the digital world."
        ]
    },
    {
        id: 5,
        title: "Simple Ways to Improve Your Lifestyle",
        category: "Lifestyle",
        date: "November 28, 2026",
        image: "images/lifestyle.jpg",
        excerpt: "Small daily habits can make a positive difference.",
        content: [
            "A healthy lifestyle starts with simple daily habits.",
            "Getting enough sleep, staying active and managing time can improve everyday life.",
            "Consistency is more important than making too many changes at once."
        ]
    },
    {
        id: 6,
        title: "Why Learning to Code Matters",
        category: "Programming",
        date: "November 25, 2026",
        image: "images/coding.jpg",
        excerpt: "Understand how coding develops creativity and problem-solving.",
        content: [
            "Coding is a useful skill that helps people create digital solutions.",
            "It develops logical thinking, creativity and problem-solving abilities.",
            "Anyone can begin learning programming with practice and patience."
        ]
    }
];

const blogGrid = document.getElementById("blogGrid");
const searchInput = document.getElementById("searchInput");
const loadMoreBtn = document.getElementById("loadMore");
const noResults = document.getElementById("noResults");

let selectedCategory = "All";
let visibleCount = 3;

function createCard(blog) {
    return `
        <article class="blog-card">
            <img src="${blog.image}" alt="${blog.title}">
            <div class="card-content">
                <span class="card-category">${blog.category}</span>
                <h3>${blog.title}</h3>
                <p>${blog.excerpt}</p>
                <span class="card-date">${blog.date}</span>
                <a class="read-more" href="blog.html?id=${blog.id}">
                    Read More →
                </a>
            </div>
        </article>
    `;
}

function renderBlogs() {
    if (!blogGrid) return;

    const searchText = searchInput.value.toLowerCase();

    const filteredBlogs = blogs.filter(blog => {
        const matchesCategory =
            selectedCategory === "All" ||
            blog.category === selectedCategory;

        const matchesSearch =
            blog.title.toLowerCase().includes(searchText) ||
            blog.excerpt.toLowerCase().includes(searchText) ||
            blog.category.toLowerCase().includes(searchText);

        return matchesCategory && matchesSearch;
    });

    const displayedBlogs = filteredBlogs.slice(0, visibleCount);

    blogGrid.innerHTML = displayedBlogs.map(createCard).join("");

    noResults.hidden = filteredBlogs.length !== 0;

    loadMoreBtn.hidden = filteredBlogs.length <= visibleCount;
}

if (blogGrid) {
    renderBlogs();

    searchInput.addEventListener("input", () => {
        visibleCount = 3;
        renderBlogs();
    });

    document.querySelectorAll(".category-btn").forEach(button => {
        button.addEventListener("click", () => {
            document.querySelector(".category-btn.active")
                ?.classList.remove("active");

            button.classList.add("active");

            selectedCategory = button.dataset.category;
            visibleCount = 3;
            renderBlogs();
        });
    });

    loadMoreBtn.addEventListener("click", () => {
        visibleCount += 3;
        renderBlogs();
    });
}

// ARTICLE DETAIL PAGE

const articleContent = document.getElementById("articleContent");

if (articleContent) {
    const params = new URLSearchParams(window.location.search);
    const articleId = Number(params.get("id"));

    const article = blogs.find(blog => blog.id === articleId);

    if (article) {
        document.title = article.title + " | BlogSpace";

        articleContent.innerHTML = `
            <span class="card-category">${article.category}</span>
            <h1 class="article-title">${article.title}</h1>
            <p class="article-meta">
                By BlogSpace Team | ${article.date}
            </p>
            <img class="article-image"
                src="${article.image}" alt="${article.title}">
            <div class="article-body">
                ${article.content.map(paragraph =>
                    `<p>${paragraph}</p>`
                ).join("")}
            </div>
        `;

        const related = blogs.filter(blog =>
            blog.category === article.category &&
            blog.id !== article.id
        ).slice(0, 2);

        document.getElementById("relatedGrid").innerHTML =
            related.map(createCard).join("");

    } else {
        articleContent.innerHTML =
            "<h2>Article not found.</h2><p>Please return to the homepage.</p>";
        document.querySelector(".article-actions").hidden = true;
        document.querySelector(".related-section").hidden = true;
    }

    document.getElementById("shareBtn").addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            alert("Article link copied!");
        } catch {
            alert("Unable to copy the link. Please copy it from your browser.");
        }
    });
}

// DARK MODE

const themeBtn = document.getElementById("themeBtn");

if (localStorage.getItem("blogTheme") === "dark") {
    document.body.classList.add("dark");
}

function updateThemeButton() {
    themeBtn.textContent =
        document.body.classList.contains("dark") ? "☀️" : "🌙";
}

updateThemeButton();

themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    localStorage.setItem("blogTheme", isDark ? "dark" : "light");

    updateThemeButton();
});
