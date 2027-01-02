(function () {
    "use strict";

    /**
     * Pinned GitHub repositories displayed on the main page (up to 5).
     * Add additional entries here to feature more pinned repositories.
     */
    const MAX_PINNED_REPOS = 5;

    const PINNED_REPOS = [
        {
            owner: "glloydNAT",
            name: "chessGPT_cliffordNet",
            url: "https://github.com/glloydNAT/chessGPT_cliffordNet",
            fallbackDescription: "Parameter-matched, unassisted two-arm experiment comparing a fixed-depth 6-layer GPT against an 8-loop Causal Looped CliffordNet with geometric algebra channel mixing, external recall, and 16 memory tokens.",
            tags: ["GitHub", "Pinned"]
        },
        {
            owner: "glloydNAT",
            name: "chessGPT_scaffoldFading",
            url: "https://github.com/glloydNAT/chessGPT_scaffoldFading",
            fallbackDescription: "Three-arm experiment testing unaugmented survival pressure, always-on scaffolding, and linear scaffold fading with reverse-KL distillation on a ~3.2M-parameter character-level chess transformer.",
            tags: ["GitHub", "Pinned"]
        },
        {
            owner: "glloydNAT",
            name: "chessFlow",
            url: "https://github.com/glloydNAT/chessFlow",
            fallbackDescription: "Public repository on GitHub.",
            tags: ["GitHub", "Pinned"]
        },
        {
            owner: "glloydNAT",
            name: "polyglotAstroOS",
            url: "https://github.com/glloydNAT/polyglotAstroOS",
            demoUrl: "polyglotAstroOS/index.html",
            fallbackDescription: "Single-file PNG + HTML + ZIP polyglot (~2.65 MiB) that boots RISC-V 32-bit musl Linux in WebAssembly (TinyEMU) with a live zodiac clock framebuffer, BusyBox shell, and SHA-256 verified payloads.",
            tags: ["GitHub", "Pinned"]
        },
        {
            owner: "glloydNAT",
            name: "kestrel",
            url: "https://github.com/glloydNAT/kestrel",
            fallbackDescription: "Dual-mode portable development VM pairing unkernel (aarch64 Linux 7.x on WebAssembly) with a Pure Rust launcher, CDP-supervised Chromium, binary /9p RPC, Wisp v1 relay, and an ~8.32 MiB PNG + HTML + ZIP polyglot.",
            tags: ["GitHub", "Pinned"]
        }
    ];

    const LANGUAGE_COLORS = {
        Python: "#3572A5",
        R: "#198CE7",
        JavaScript: "#f1e05a",
        TypeScript: "#3178c6",
        Go: "#00ADD8",
        C: "#555555",
        "C++": "#f34b7d",
        Rust: "#dea584",
        HTML: "#e34c26",
        CSS: "#563d7c",
        Shell: "#89e051",
        Cython: "#fedf5b"
    };

    function getRepoColumnClass(count) {
        if (count === 1) {
            return "col-12 col-lg-8";
        }
        if (count === 3) {
            return "col-12 col-md-6 col-lg-4";
        }
        return "col-12 col-md-6";
    }

    function createRepoCard(repo, visibleCount) {
        const col = document.createElement("div");
        col.className = getRepoColumnClass(visibleCount);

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

        const actions = document.createElement("div");
        actions.className = "ms-auto d-flex align-items-center gap-3";

        if (repo.demoUrl) {
            const demoLink = document.createElement("a");
            demoLink.href = repo.demoUrl;
            demoLink.className = "fw-semibold text-decoration-none";
            demoLink.textContent = "Live Demo \u2192";
            actions.appendChild(demoLink);
        }

        const viewLink = document.createElement("a");
        viewLink.href = repo.url;
        viewLink.target = "_blank";
        viewLink.rel = "noopener noreferrer";
        viewLink.className = "fw-semibold text-decoration-none";
        viewLink.textContent = "View on GitHub \u2192";
        actions.appendChild(viewLink);
        bottom.appendChild(actions);

        card.appendChild(top);
        card.appendChild(bottom);
        col.appendChild(card);

        return { col, desc, bottom, viewLink: actions };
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

        const reposToShow = PINNED_REPOS.slice(0, MAX_PINNED_REPOS);
        container.innerHTML = "";
        reposToShow.forEach(function (repo) {
            const elements = createRepoCard(repo, reposToShow.length);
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

    function decodeSegment(codes, offset) {
        return codes.map(function (c) {
            return String.fromCharCode(c - offset);
        }).join("");
    }

    function decodeEmail() {
        var userPart = decodeSegment([110, 115, 115, 118, 128, 107, 56], 7);
        var hostPart = decodeSegment([128, 121, 120, 57, 112, 111, 128], 11);
        return userPart + String.fromCharCode(64) + hostPart;
    }

    function getMailScheme() {
        return String.fromCharCode(109, 97, 105, 108, 116, 111, 58);
    }

    function copyText(text, btn) {
        function markCopied() {
            var original = btn.textContent;
            btn.textContent = "Copied!";
            window.setTimeout(function () {
                btn.textContent = original;
            }, 2000);
        }

        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            navigator.clipboard.writeText(text).then(markCopied).catch(function () {
                fallbackCopy(text, markCopied);
            });
            return;
        }
        fallbackCopy(text, markCopied);
    }

    function fallbackCopy(text, onDone) {
        var textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        try {
            document.execCommand("copy");
            onDone();
        } catch (err) {
            // Ignore clipboard errors gracefully
        }
        document.body.removeChild(textarea);
    }

    function initEmailProtection() {
        document.querySelectorAll("[data-email-trigger]").forEach(function (el) {
            el.addEventListener("click", function (event) {
                event.preventDefault();
                window.location.href = getMailScheme() + decodeEmail();
            });
        });

        var revealBtn = document.querySelector("[data-email-reveal]");
        var slot = document.querySelector("[data-email-slot]");
        if (!revealBtn || !slot) {
            return;
        }

        revealBtn.addEventListener("click", function () {
            var addr = decodeEmail();
            slot.innerHTML = "";

            var wrap = document.createElement("div");
            wrap.className = "d-flex flex-wrap align-items-center gap-2";

            var link = document.createElement("a");
            link.className = "fw-semibold";
            link.href = getMailScheme() + addr;
            link.textContent = addr;

            var copyBtn = document.createElement("button");
            copyBtn.type = "button";
            copyBtn.className = "sw-email-copy-btn";
            copyBtn.textContent = "Copy";
            copyBtn.setAttribute("aria-label", "Copy email address");
            copyBtn.addEventListener("click", function () {
                copyText(addr, copyBtn);
            });

            wrap.appendChild(link);
            wrap.appendChild(copyBtn);
            slot.appendChild(wrap);
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        initPinnedRepos();
        initCvPreview();
        initEmailProtection();
    });
})();
