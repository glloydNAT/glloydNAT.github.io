(function () {
    "use strict";

    /**
     * Pinned GitHub repositories displayed on the main page.
     * Add additional entries here to feature more pinned repositories.
     */
    const PINNED_REPOS = [
        {
            owner: "glloydNAT",
            name: "ninthNotch",
            url: "https://github.com/glloydNAT/ninthNotch",
            fallbackDescription: "Public repository on GitHub.",
            tags: ["GitHub", "Pinned"]
        }
    ];

    const LANGUAGE_COLORS = {
        Python: "#3572A5",
        R: "#198CE7",
        JavaScript: "#f1e05a",
        Go: "#00ADD8",
        HTML: "#e34c26",
        CSS: "#563d7c",
        Shell: "#89e051",
        Cython: "#fedf5b"
    };

    function createRepoCard(repo) {
        const col = document.createElement("div");
        col.className = PINNED_REPOS.length === 1 ? "col-12 col-lg-8" : "col-12 col-md-6";

        const card = document.createElement("article");
        card.className = "sw-card sw-card-interactive sw-repo-card";

        const top = document.createElement("div");

        const header = document.createElement("div");
        header.className = "d-flex align-items-start justify-content-between gap-2 mb-2";

        const titleWrap = document.createElement("div");
        const repoLink = document.createElement("a");
        repoLink.className = "sw-repo-name";
        repoLink.href = repo.url;
        repoLink.target = "_blank";
        repoLink.rel = "noopener noreferrer";
        repoLink.textContent = repo.owner + "/" + repo.name;
        titleWrap.appendChild(repoLink);

        const badge = document.createElement("span");
        badge.className = "sw-pill sw-pill-terracotta";
        badge.textContent = "Pinned";

        header.appendChild(titleWrap);
        header.appendChild(badge);

        const desc = document.createElement("p");
        desc.className = "text-body-secondary mb-0";
        desc.dataset.repoDesc = repo.name;
        desc.textContent = repo.fallbackDescription;

        top.appendChild(header);
        top.appendChild(desc);

        const bottom = document.createElement("div");
        bottom.className = "sw-repo-meta";
        bottom.dataset.repoMeta = repo.name;

        const viewLink = document.createElement("a");
        viewLink.href = repo.url;
        viewLink.target = "_blank";
        viewLink.rel = "noopener noreferrer";
        viewLink.className = "ms-auto fw-semibold text-decoration-none";
        viewLink.textContent = "View on GitHub \u2192";
        bottom.appendChild(viewLink);

        card.appendChild(top);
        card.appendChild(bottom);
        col.appendChild(card);

        return { col, desc, bottom, viewLink };
    }

    function hydrateRepoMetadata(repo, elements) {
        if (typeof window.fetch !== "function") {
            return;
        }

        const apiUrl = "https://api.github.com/repos/" + encodeURIComponent(repo.owner) + "/" + encodeURIComponent(repo.name);

        fetch(apiUrl, { headers: { Accept: "application/vnd.github+json" } })
            .then(function (response) {
                if (!response.ok) {
                    throw new Error("GitHub API status " + response.status);
                }
                return response.json();
            })
            .then(function (data) {
                if (data.description) {
                    elements.desc.textContent = data.description;
                }

                // Insert language and stars before the "View on GitHub" link
                if (data.language) {
                    const langSpan = document.createElement("span");
                    const dot = document.createElement("span");
                    dot.className = "sw-lang-dot";
                    if (LANGUAGE_COLORS[data.language]) {
                        dot.style.backgroundColor = LANGUAGE_COLORS[data.language];
                    }
                    langSpan.appendChild(dot);
                    langSpan.appendChild(document.createTextNode(data.language));
                    elements.bottom.insertBefore(langSpan, elements.viewLink);
                }

                if (typeof data.stargazers_count === "number") {
                    const starSpan = document.createElement("span");
                    starSpan.textContent = "\u2605 " + data.stargazers_count;
                    elements.bottom.insertBefore(starSpan, elements.viewLink);
                }

                if (data.pushed_at) {
                    const updatedDate = new Date(data.pushed_at);
                    if (!Number.isNaN(updatedDate.getTime())) {
                        const dateSpan = document.createElement("span");
                        dateSpan.textContent = "Updated " + updatedDate.toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short"
                        });
                        elements.bottom.insertBefore(dateSpan, elements.viewLink);
                    }
                }
            })
            .catch(function () {
                // Keep static fallback silently when offline or rate-limited
            });
    }

    function initPinnedRepos() {
        const container = document.getElementById("pinned-repos-grid");
        if (!container) {
            return;
        }

        container.innerHTML = "";
        PINNED_REPOS.forEach(function (repo) {
            const elements = createRepoCard(repo);
            container.appendChild(elements.col);
            hydrateRepoMetadata(repo, elements);
        });
    }

    function initCvPreview() {
        const toggleButtons = document.querySelectorAll("[data-cv-preview-toggle]");
        const previewCollapseEl = document.getElementById("cvPreviewCollapse");
        const iframeEl = document.getElementById("cvPreviewFrame");

        if (!previewCollapseEl || !iframeEl || toggleButtons.length === 0) {
            return;
        }

        const pdfSrc = iframeEl.getAttribute("data-src");

        previewCollapseEl.addEventListener("show.bs.collapse", function () {
            if (pdfSrc && !iframeEl.getAttribute("src")) {
                iframeEl.setAttribute("src", pdfSrc);
            }
            toggleButtons.forEach(function (btn) {
                btn.setAttribute("aria-expanded", "true");
                if (btn.hasAttribute("data-cv-toggle-label")) {
                    btn.textContent = "Hide CV Preview";
                }
            });
        });

        previewCollapseEl.addEventListener("hide.bs.collapse", function () {
            toggleButtons.forEach(function (btn) {
                btn.setAttribute("aria-expanded", "false");
                if (btn.hasAttribute("data-cv-toggle-label")) {
                    btn.textContent = "Preview CV";
                }
            });
        });

        document.querySelectorAll("[data-cv-open-preview]").forEach(function (link) {
            link.addEventListener("click", function () {
                if (window.bootstrap && window.bootstrap.Collapse) {
                    window.bootstrap.Collapse.getOrCreateInstance(previewCollapseEl, { toggle: false }).show();
                }
            });
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        initPinnedRepos();
        initCvPreview();
    });
})();
