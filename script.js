
/* =========================================
   NEXUS OS - MAIN JAVASCRIPT
   ========================================= */

document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // 1. SYSTEM STARTUP
    // =====================================

    const startupScreen = document.getElementById("startup-screen");
    const desktop = document.getElementById("desktop");

    setTimeout(() => {
        startupScreen.classList.add("hidden");
        desktop.classList.remove("hidden");
        updateClock();
        updateSystemStatus();
        addNotification("NEXUS OS started successfully!");
    }, 3500);


    // =====================================
    // 2. CLOCK AND DATE
    // =====================================

    function updateClock() {
        const now = new Date();

        const time = now.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });

        const fullTime = now.toLocaleTimeString();

        const date = now.toLocaleDateString([], {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        });

        const shortDate = now.toLocaleDateString();

        setText("top-clock", time);
        setText("taskbar-clock", time);
        setText("top-date", shortDate);
        setText("widget-clock", fullTime);
        setText("widget-date", date);
        setText("calendar-date", now.toLocaleDateString([], {
            month: "long",
            day: "numeric",
            year: "numeric"
        }));
    }

    setInterval(updateClock, 1000);


    // =====================================
    // 3. HELPER FUNCTIONS
    // =====================================

    function setText(id, value) {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = value;
        }
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]);
    }


    // =====================================
    // 4. NOTIFICATIONS
    // =====================================

    const notificationCenter =
        document.getElementById("notification-center");

    function addNotification(message) {
        const paragraph = document.createElement("p");
        paragraph.textContent = message;

        if (notificationCenter) {
            const oldMessage =
                notificationCenter.querySelector("p");

            if (oldMessage) {
                oldMessage.remove();
            }

            notificationCenter.insertBefore(
                paragraph,
                notificationCenter.querySelector(".close-panel")
            );
        }
    }

    document.getElementById("notification-button")
        ?.addEventListener("click", () => {
            notificationCenter.classList.toggle("hidden");
            document.getElementById("control-center")
                .classList.add("hidden");
        });


    // =====================================
    // 5. START MENU
    // =====================================

    const startMenu = document.getElementById("start-menu");

    function toggleStartMenu() {
        startMenu.classList.toggle("hidden");
    }

    document.getElementById("start-button")
        ?.addEventListener("click", toggleStartMenu);

    document.getElementById("taskbar-start")
        ?.addEventListener("click", toggleStartMenu);


    // =====================================
    // 6. CONTROL CENTER
    // =====================================

    const controlCenter =
        document.getElementById("control-center");

    document.getElementById("control-button")
        ?.addEventListener("click", () => {
            controlCenter.classList.toggle("hidden");
            notificationCenter.classList.add("hidden");
        });

    document.querySelectorAll(".close-panel")
        .forEach(button => {
            button.addEventListener("click", () => {
                button.closest(".floating-panel")
                    ?.classList.add("hidden");
            });
        });


    // =====================================
    // 7. SOUND SETTINGS
    // =====================================

    let soundEnabled = true;
    let soundVolume = 0.5;
    let audioContext = null;

    function playSound(frequency = 600) {
        if (!soundEnabled) return;

        try {
            const AudioContextClass =
                window.AudioContext || window.webkitAudioContext;

            if (!AudioContextClass) return;

            if (!audioContext) {
                audioContext = new AudioContextClass();
            }

            if (audioContext.state === "suspended") {
                audioContext.resume();
            }

            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();

            oscillator.type = "sine";
            oscillator.frequency.value = frequency;

            gain.gain.setValueAtTime(
                soundVolume * 0.08,
                audioContext.currentTime
            );

            gain.gain.exponentialRampToValueAtTime(
                0.001,
                audioContext.currentTime + 0.15
            );

            oscillator.connect(gain);
            gain.connect(audioContext.destination);

            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.15);

        } catch (error) {
            console.log("Sound is unavailable.");
        }
    }

    document.getElementById("sound-toggle")
        ?.addEventListener("click", event => {
            soundEnabled = !soundEnabled;

            event.target.textContent = soundEnabled
                ? "🔊 Sound: On"
                : "🔇 Sound: Off";

            if (soundEnabled) playSound();
        });

    document.getElementById("volume-control")
        ?.addEventListener("input", event => {
            soundVolume = Number(event.target.value) / 100;
        });


    // =====================================
    // 8. THEME SETTINGS
    // =====================================

    const themeButton = document.getElementById("theme-toggle");

    const themes = [
        "dark",
        "light",
        "blue",
        "purple",
        "pink",
        "green"
    ];

    let currentTheme = "dark";

    function applyTheme(theme) {
        currentTheme = theme;

        document.body.classList.remove("light-theme");

        document.documentElement.style.setProperty(
            "--blue", "#00d9ff"
        );

        document.documentElement.style.setProperty(
            "--purple", "#9b5cff"
        );

        document.documentElement.style.setProperty(
            "--pink", "#ff39d6"
        );

        if (theme === "light") {
            document.body.classList.add("light-theme");
        }

        if (theme === "blue") {
            document.documentElement.style.setProperty(
                "--blue", "#00aaff"
            );
            document.documentElement.style.setProperty(
                "--purple", "#0066ff"
            );
        }

        if (theme === "purple") {
            document.documentElement.style.setProperty(
                "--blue", "#bb77ff"
            );
            document.documentElement.style.setProperty(
                "--purple", "#873bff"
            );
        }

        if (theme === "pink") {
            document.documentElement.style.setProperty(
                "--blue", "#ff65c7"
            );
            document.documentElement.style.setProperty(
                "--purple", "#a855f7"
            );
        }

        if (theme === "green") {
            document.documentElement.style.setProperty(
                "--blue", "#00ff9d"
            );
            document.documentElement.style.setProperty(
                "--purple", "#00b894"
            );
        }

        try {
            localStorage.setItem("nexus-theme", theme);
        } catch (error) {
            console.log("Theme could not be saved.");
        }
    }

    try {
        const savedTheme = localStorage.getItem("nexus-theme");

        if (savedTheme && themes.includes(savedTheme)) {
            applyTheme(savedTheme);
        }
    } catch (error) {
        console.log("Saved theme unavailable.");
    }

    themeButton?.addEventListener("click", () => {
        const index = themes.indexOf(currentTheme);
        const nextTheme = themes[(index + 1) % themes.length];

        applyTheme(nextTheme);
        addNotification("Theme changed to " + nextTheme + ".");
        playSound(700);
    });


    // =====================================
    // 9. SPACESHIP CURSOR
    // =====================================

    const spaceshipSVG =
        '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">' +
        '<path d="M20 2 L28 26 L20 22 L12 26 Z" fill="#00d9ff" stroke="#ffffff" stroke-width="1.5"/>' +
        '<path d="M16 25 L20 36 L24 25" fill="#ff39d6"/>' +
        '<circle cx="20" cy="16" r="3" fill="#ffffff"/>' +
        '</svg>';

    const spaceshipCursor =
        "url('data:image/svg+xml," +
        encodeURIComponent(spaceshipSVG) +
        "') 20 16, auto";

    document.body.style.cursor = spaceshipCursor;

    document.querySelectorAll("button, input")
        .forEach(element => {
            element.style.cursor = spaceshipCursor;
        });


    // =====================================
    // 10. APPLICATION WINDOW SYSTEM
    // =====================================

    const windowArea = document.getElementById("window-area");
    const runningApps = document.getElementById("running-apps");

    const openWindows = new Map();

    let windowCounter = 0;
    let highestZIndex = 210;

    const appInformation = {
        files: {
            name: "File Manager",
            icon: "📁"
        },
        editor: {
            name: "Text Editor",
            icon: "📝"
        },
        calculator: {
            name: "Calculator",
            icon: "🧮"
        },
        gallery: {
            name: "Image Viewer",
            icon: "🖼️"
        },
        media: {
            name: "Media Player",
            icon: "🎵"
        },
        browser: {
            name: "Web Browser",
            icon: "🌐"
        },
        settings: {
            name: "Settings",
            icon: "⚙️"
        },
        pdf: {
            name: "PDF Viewer",
            icon: "📄"
        },
        store: {
            name: "App Store",
            icon: "🛍️"
        },
        games: {
            name: "Games",
            icon: "🎮"
        },
        calendar: {
            name: "Calendar",
            icon: "📅"
        },
        voice: {
            name: "Voice Assistant",
            icon: "🎤"
        },
        desktops: {
            name: "Virtual Desktops",
            icon: "🖥️"
        }
    };


    // =====================================
    // 11. APPLICATION CONTENT
    // =====================================

    function getAppContent(app) {

        switch (app) {

            // FILE MANAGER
            case "files":
                return `
                    <h2>📁 My Files</h2>
                    <p>Select a file from your device.</p>

                    <input type="file" id="file-picker" multiple>

                    <div id="file-results" style="margin-top:20px;">
                        No files selected.
                    </div>
                `;


            // TEXT EDITOR
            case "editor":
                return `
                    <h2>📝 Text Editor</h2>

                    <input
                        type="text"
                        id="editor-filename"
                        value="My Document.txt"
                        style="width:100%;padding:10px;margin-bottom:10px;"
                    >

                    <textarea
                        id="editor-text"
                        placeholder="Start writing..."
                        style="width:100%;height:230px;padding:12px;resize:vertical;"
                    ></textarea>

                    <div style="margin-top:12px;">
                        <button class="nexus-action" id="save-document">
                            Save Document
                        </button>

                        <button class="nexus-action" id="open-document">
                            Open Document
                        </button>
                    </div>

                    <input
                        type="file"
                        id="editor-file-picker"
                        accept=".txt,.md,.html,.css,.js"
                        hidden
                    >
                `;


            // CALCULATOR
            case "calculator":
                return `
                    <h2>🧮 Calculator</h2>

                    <input
                        type="text"
                        id="calculator-display"
                        readonly
                        placeholder="0"
                        style="width:100%;padding:15px;font-size:24px;text-align:right;margin-bottom:12px;"
                    >

                    <div class="calculator-grid">
                        ${["7","8","9","÷",
                           "4","5","6","×",
                           "1","2","3","−",
                           "0",".","C","+",
                           "(",")","⌫","="].map(value => `
                            <button
                                class="calculator-key"
                                data-key="${value}"
                            >${value}</button>
                        `).join("")}
                    </div>
                `;


            // IMAGE VIEWER
            case "gallery":
                return `
                    <h2>🖼️ Image Viewer</h2>

                    <input
                        type="file"
                        id="image-picker"
                        accept="image/*"
                    >

                    <div style="margin-top:15px;text-align:center;">
                        <img
                            id="gallery-image"
                            alt="Selected image"
                            style="max-width:100%;max-height:270px;display:none;object-fit:contain;"
                        >
                    </div>

                    <div style="margin-top:12px;">
                        <button class="nexus-action" id="rotate-image">
                            Rotate Image
                        </button>

                        <button class="nexus-action" id="zoom-image">
                            Zoom Image
                        </button>
                    </div>
                `;


            // MEDIA PLAYER
            case "media":
                return `
                    <h2>🎵 Media Player</h2>

                    <input
                        type="file"
                        id="media-picker"
                        accept="audio/*,video/*"
                    >

                    <div id="media-container" style="margin-top:20px;">
                        <p>Select an audio or video file to play.</p>
                    </div>
                `;


            // BROWSER
            case "browser":
                return `
                    <h2>🌐 Web Browser</h2>

                    <p>
                        Open a website in a new browser tab.
                        Some websites may block embedding.
                    </p>

                    <input
                        type="url"
                        id="browser-address"
                        placeholder="https://example.com"
                        style="width:100%;padding:12px;margin:15px 0;"
                    >

                    <button class="nexus-action" id="browser-go">
                        Open Website
                    </button>

                    <p style="margin-top:15px;">
                        External websites may be restricted by your school.
                    </p>
                `;


            // SETTINGS
            case "settings":
                return `
                    <h2>⚙️ NEXUS Settings</h2>

                    <h3 style="margin:20px 0 10px;">Appearance</h3>

                    <button class="nexus-action" data-theme="dark">Dark</button>
                    <button class="nexus-action" data-theme="light">Light</button>
                    <button class="nexus-action" data-theme="blue">Blue</button>
                    <button class="nexus-action" data-theme="purple">Purple</button>
                    <button class="nexus-action" data-theme="pink">Pink</button>
                    <button class="nexus-action" data-theme="green">Green</button>

                    <h3 style="margin:20px 0 10px;">Wallpaper</h3>

                    <input type="file" id="wallpaper-picker" accept="image/*">

                    <h3 style="margin:20px 0 10px;">System</h3>

                    <p>NEXUS OS Version 1.0.0</p>
                    <p>Static browser operating system.</p>
                `;


            // PDF VIEWER
            case "pdf":
                return `
                    <h2>📄 PDF Viewer</h2>

                    <input
                        type="file"
                        id="pdf-picker"
                        accept="application/pdf"
                    >

                    <div id="pdf-container" style="margin-top:15px;">
                        <p>Select a PDF file to view it.</p>
                    </div>
                `;


            // APP STORE
            case "store":
                return `
                    <h2>🛍️ NEXUS App Store</h2>

                    <p>Discover websites and browser games.</p>

                    <div style="margin-top:20px;display:grid;gap:12px;">

                        <div class="store-item">
                            <h3>🎮 GitHub Pages Games</h3>
                            <p>Launch your own browser games.</p>
                            <button class="nexus-action" data-open="games">
                                Open Games
                            </button>
                        </div>

                        <div class="store-item">
                            <h3>🌐 Web Applications</h3>
                            <p>Open websites that work in your browser.</p>
                            <button class="nexus-action" data-open="browser">
                                Open Browser
                            </button>
                        </div>

                    </div>
                `;


            // GAMES
            case "games":
                return `
                    <h2>🎮 NEXUS Games</h2>

                    <p>Add your GitHub Pages game links here.</p>

                    <input
                        type="url"
                        id="game-address"
                        placeholder="https://yourname.github.io/game/"
                        style="width:100%;padding:12px;margin:15px 0;"
                    >

                    <button class="nexus-action" id="add-game">
                        Open Game
                    </button>
                `;


            // CALENDAR
            case "calendar":
                return `
                    <h2>📅 Calendar</h2>
                    <div id="full-calendar"></div>
                `;


            // VOICE ASSISTANT
            case "voice":
                return `
                    <h2>🎤 NEXUS Voice Assistant</h2>

                    <p>Voice recognition depends on browser support and permissions.</p>

                    <button class="nexus-action" id="voice-start">
                        Start Listening
                    </button>

                    <p id="voice-result" style="margin-top:20px;">
                        Waiting for a command...
                    </p>
                `;


            // VIRTUAL DESKTOPS
            case "desktops":
                return `
                    <h2>🖥️ Virtual Desktops</h2>

                    <p>Choose a workspace.</p>

                    <div style="display:flex;gap:10px;margin-top:20px;">
                        <button class="nexus-action" data-desktop="1">
                            Desktop 1
                        </button>

                        <button class="nexus-action" data-desktop="2">
                            Desktop 2
                        </button>

                        <button class="nexus-action" data-desktop="3">
                            Desktop 3
                        </button>
                    </div>

                    <p id="desktop-message" style="margin-top:20px;">
                        Current workspace: Desktop 1
                    </p>
                `;


            default:
                return `
                    <h2>NEXUS OS</h2>
                    <p>This application is not available yet.</p>
                `;
        }
    }


    // =====================================
    // 12. OPEN APPLICATION
    // =====================================

    function openApp(app) {
        if (!appInformation[app]) {
            addNotification("Application not found.");
            return;
        }

        startMenu.classList.add("hidden");
        controlCenter.classList.add("hidden");
        notificationCenter.classList.add("hidden");

        playSound(650);

        if (openWindows.has(app)) {
            const existing = openWindows.get(app);

            existing.element.classList.remove("hidden");
            existing.element.style.zIndex = ++highestZIndex;

            existing.minimized = false;
            return;
        }

        const info = appInformation[app];
        const id = "nexus-window-" + (++windowCounter);

        const element = document.createElement("article");

        element.className = "app-window";
        element.id = id;

        element.innerHTML = `
            <header class="window-header">

                <div class="window-title">
                    <span>${info.icon}</span>
                    <span>${info.name}</span>
                </div>

                <div class="window-controls">

                    <button data-action="minimize"
                        aria-label="Minimize">−</button>

                    <button data-action="maximize"
                        aria-label="Maximize">□</button>

                    <button data-action="close"
                        aria-label="Close">×</button>

                </div>

            </header>

            <div class="window-content">
                ${getAppContent(app)}
            </div>
        `;

        element.style.zIndex = ++highestZIndex;

        windowArea.appendChild(element);

        const windowData = {
            element,
            minimized: false,
            maximized: false,
            oldPosition: null,
            taskbarButton: null
        };

        openWindows.set(app, windowData);

        const taskbarButton = document.createElement("button");

        taskbarButton.className = "taskbar-app";
        taskbarButton.textContent = info.icon + " " + info.name;

        taskbarButton.addEventListener("click", () => {
            if (windowData.minimized) {
                element.classList.remove("hidden");
                windowData.minimized = false;
            }

            element.style.zIndex = ++highestZIndex;
        });

        runningApps.appendChild(taskbarButton);
        windowData.taskbarButton = taskbarButton;

        setupWindow(element, app, windowData);
        setupApplication(app, element);

        addNotification(info.name + " opened.");
    }


    // =====================================
    // 13. WINDOW CONTROLS
    // =====================================

    function setupWindow(element, app, data) {

        const header = element.querySelector(".window-header");

        element.addEventListener("mousedown", () => {
            element.style.zIndex = ++highestZIndex;
        });

        element.querySelectorAll("[data-action]")
            .forEach(button => {

                button.addEventListener("click", event => {
                    event.stopPropagation();

                    const action = button.dataset.action;

                    if (action === "close") {
                        element.remove();

                        data.taskbarButton.remove();
                        openWindows.delete(app);

                        addNotification(
                            appInformation[app].name + " closed."
                        );
                    }

                    if (action === "minimize") {
                        element.classList.add("hidden");
                        data.minimized = true;
                    }

                    if (action === "maximize") {

                        if (!data.maximized) {
                            data.oldPosition = {
                                top: element.style.top,
                                left: element.style.left,
                                width: element.style.width,
                                height: element.style.height
                            };

                            element.style.top = "0";
                            element.style.left = "0";
                            element.style.width = "100%";
                            element.style.height = "100%";

                            data.maximized = true;

                        } else if (data.oldPosition) {

                            Object.assign(
                                element.style,
                                data.oldPosition
                            );

                            data.maximized = false;
                        }
                    }
                });
            });


        // DRAGGABLE WINDOWS

        let dragging = false;
        let startX = 0;
        let startY = 0;
        let originalLeft = 0;
        let originalTop = 0;

        header.addEventListener("pointerdown", event => {

            if (event.target.closest("button")) return;
            if (data.maximized) return;

            dragging = true;

            startX = event.clientX;
            startY = event.clientY;

            originalLeft = element.offsetLeft;
            originalTop = element.offsetTop;

            header.setPointerCapture(event.pointerId);
        });

        header.addEventListener("pointermove", event => {

            if (!dragging) return;

            const newLeft = originalLeft + event.clientX - startX;
            const newTop = originalTop + event.clientY - startY;

            const maxLeft = windowArea.clientWidth -
                element.offsetWidth;

            const maxTop = windowArea.clientHeight -
                element.offsetHeight;

            element.style.left =
                Math.max(0, Math.min(maxLeft, newLeft)) + "px";

            element.style.top =
                Math.max(0, Math.min(maxTop, newTop)) + "px";
        });

        header.addEventListener("pointerup", () => {
            dragging = false;
        });

        header.addEventListener("pointercancel", () => {
            dragging = false;
        });
    }


    // =====================================
    // 14. APP-SPECIFIC FUNCTIONALITY
    // =====================================

    function setupApplication(app, element) {

        const content = element.querySelector(".window-content");


        // FILE MANAGER

        if (app === "files") {

            const picker = content.querySelector("#file-picker");
            const results = content.querySelector("#file-results");

            picker.addEventListener("change", () => {

                results.replaceChildren();

                if (!picker.files.length) {
                    results.textContent = "No files selected.";
                    return;
                }

                Array.from(picker.files).forEach(file => {

                    const item = document.createElement("p");

                    item.textContent =
                        "📄 " + file.name +
                        " (" + Math.round(file.size / 1024) + " KB)";

                    item.style.margin = "10px 0";

                    results.appendChild(item);
                });
            });
        }


        // TEXT EDITOR

        if (app === "editor") {

            const textArea = content.querySelector("#editor-text");
            const fileName = content.querySelector("#editor-filename");
            const saveButton = content.querySelector("#save-document");
            const openButton = content.querySelector("#open-document");
            const picker = content.querySelector("#editor-file-picker");

            saveButton.addEventListener("click", () => {

                const blob = new Blob(
                    [textArea.value],
                    { type: "text/plain" }
                );

                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");

                link.href = url;
                link.download = fileName.value.trim() || "document.txt";

                link.click();

                setTimeout(() => URL.revokeObjectURL(url), 1000);

                addNotification("Document exported.");
            });

            openButton.addEventListener("click", () => {
                picker.click();
            });

            picker.addEventListener("change", async () => {

                const file = picker.files[0];

                if (!file) return;

                textArea.value = await file.text();
                fileName.value = file.name;

                addNotification("Document opened.");
            });
        }


        // CALCULATOR

        if (app === "calculator") {

            const display =
                content.querySelector("#calculator-display");

            let expression = "";

            content.querySelectorAll(".calculator-key")
                .forEach(button => {

                    button.addEventListener("click", () => {

                        const key = button.dataset.key;

                        if (key === "C") {
                            expression = "";
                            display.value = "";
                            return;
                        }

                        if (key === "⌫") {
                            expression = expression.slice(0, -1);
                            display.value = expression;
                            return;
                        }

                        if (key === "=") {

                            try {
                                expression = String(
                                    calculateExpression(expression)
                                );

                                display.value = expression;

                            } catch (error) {
                                display.value = "Error";
                                expression = "";
                            }

                            return;
                        }

                        const converted = {
                            "×": "*",
                            "÷": "/",
                            "−": "-"
                        };

                        expression += converted[key] || key;
                        display.value = expression;
                    });
                });
        }


        // IMAGE VIEWER

        if (app === "gallery") {

            const picker = content.querySelector("#image-picker");
            const image = content.querySelector("#gallery-image");

            let rotation = 0;
            let zoom = 1;
            let imageURL = null;

            picker.addEventListener("change", () => {

                const file = picker.files[0];

                if (!file) return;

                if (imageURL) URL.revokeObjectURL(imageURL);

                imageURL = URL.createObjectURL(file);

                image.src = imageURL;
                image.style.display = "inline-block";

                rotation = 0;
                zoom = 1;
                image.style.transform = "";
            });

            content.querySelector("#rotate-image")
                .addEventListener("click", () => {

                    rotation += 90;

                    image.style.transform =
                        `rotate(${rotation}deg) scale(${zoom})`;
                });

            content.querySelector("#zoom-image")
                .addEventListener("click", () => {

                    zoom = zoom >= 2 ? 1 : zoom + 0.25;

                    image.style.transform =
                        `rotate(${rotation}deg) scale(${zoom})`;
                });
        }


        // MEDIA PLAYER

        if (app === "media") {

            const picker = content.querySelector("#media-picker");
            const container = content.querySelector("#media-container");

            let mediaURL = null;

            picker.addEventListener("change", () => {

                const file = picker.files[0];

                if (!file) return;

                if (mediaURL) URL.revokeObjectURL(mediaURL);

                mediaURL = URL.createObjectURL(file);

                container.replaceChildren();

                const player = document.createElement(
                    file.type.startsWith("video/")
                        ? "video"
                        : "audio"
                );

                player.src = mediaURL;
                player.controls = true;
                player.style.maxWidth = "100%";
                player.style.width = "100%";

                container.appendChild(player);
            });
        }


        // BROWSER

        if (app === "browser") {

            content.querySelector("#browser-go")
                .addEventListener("click", () => {

                    let address =
                        content.querySelector("#browser-address").value.trim();

                    if (!address) return;

                    if (!/^https?:\/\//i.test(address)) {
                        address = "https://" + address;
                    }

                    try {
                        const url = new URL(address);

                        if (!["http:", "https:"].includes(url.protocol)) {
                            throw new Error("Invalid address");
                        }

                        window.open(url.href, "_blank", "noopener");

                    } catch (error) {
                        addNotification("Please enter a valid website address.");
                    }
                });
        }


        // SETTINGS

        if (app === "settings") {

            content.querySelectorAll("[data-theme]")
                .forEach(button => {

                    button.addEventListener("click", () => {
                        applyTheme(button.dataset.theme);
                        addNotification("Theme updated.");
                    });
                });

            const wallpaperPicker =
                content.querySelector("#wallpaper-picker");

            wallpaperPicker.addEventListener("change", () => {

                const file = wallpaperPicker.files[0];

                if (!file || !file.type.startsWith("image/")) return;

                const reader = new FileReader();

                reader.onload = () => {
                    document.querySelector(".wallpaper").style.background =
                        `url("${reader.result}") center / cover no-repeat`;
                };

                reader.readAsDataURL(file);
            });
        }


        // PDF VIEWER

        if (app === "pdf") {

            const picker = content.querySelector("#pdf-picker");
            const container = content.querySelector("#pdf-container");

            let pdfURL = null;

            picker.addEventListener("change", () => {

                const file = picker.files[0];

                if (!file) return;

                if (pdfURL) URL.revokeObjectURL(pdfURL);

                pdfURL = URL.createObjectURL(file);

                const frame = document.createElement("iframe");

                frame.src = pdfURL;
                frame.title = "PDF document";
                frame.style.width = "100%";
                frame.style.height = "350px";
                frame.style.border = "0";

                container.replaceChildren(frame);
            });
        }


        // GAMES

        if (app === "games") {

            content.querySelector("#add-game")
                .addEventListener("click", () => {

                    let address =
                        content.querySelector("#game-address").value.trim();

                    if (!address) return;

                    if (!/^https?:\/\//i.test(address)) {
                        address = "https://" + address;
                    }

                    try {
                        const url = new URL(address);

                        if (!["http:", "https:"].includes(url.protocol)) {
                            throw new Error("Invalid URL");
                        }

                        window.open(url.href, "_blank", "noopener");

                    } catch (error) {
                        addNotification("Please enter a valid game link.");
                    }
                });
        }


        // CALENDAR

        if (app === "calendar") {

            const calendar = content.querySelector("#full-calendar");

            const now = new Date();

            calendar.textContent = now.toLocaleDateString([], {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric"
            });

            calendar.style.fontSize = "25px";
            calendar.style.marginTop = "20px";
        }


        // VOICE ASSISTANT

        if (app === "voice") {

            const button = content.querySelector("#voice-start");
            const result = content.querySelector("#voice-result");

            const SpeechRecognition =
                window.SpeechRecognition ||
                window.webkitSpeechRecognition;

            if (!SpeechRecognition) {
                button.disabled = true;
                result.textContent =
                    "Voice recognition is not supported by this browser.";
            } else {

                button.addEventListener("click", () => {

                    const recognition = new SpeechRecognition();

                    recognition.lang = "en-US";
                    recognition.interimResults = false;

                    result.textContent = "Listening...";

                    recognition.onresult = event => {

                        const command =
                            event.results[0][0].transcript.toLowerCase();

                        result.textContent = "You said: " + command;

                        if (command.includes("calculator")) {
                            openApp("calculator");
                        } else if (command.includes("files")) {
                            openApp("files");
                        } else if (command.includes("settings")) {
                            openApp("settings");
                        } else if (command.includes("editor")) {
                            openApp("editor");
                        } else {
                            result.textContent +=
                                " — I don't recognize that command yet.";
                        }
                    };

                    recognition.onerror = () => {
                        result.textContent =
                            "Voice recognition could not start.";
                    };

                    recognition.start();
                });
            }
        }


        // VIRTUAL DESKTOPS

        if (app === "desktops") {

            content.querySelectorAll("[data-desktop]")
                .forEach(button => {

                    button.addEventListener("click", () => {

                        const number = button.dataset.desktop;

                        content.querySelector("#desktop-message")
                            .textContent =
                            "Selected workspace: Desktop " + number;

                        addNotification(
                            "Workspace " + number + " selected."
                        );
                    });
                });
        }


        // APP STORE SHORTCUTS

        content.querySelectorAll("[data-open]")
            .forEach(button => {

                button.addEventListener("click", () => {
                    openApp(button.dataset.open);
                });
            });

    }


    // =====================================
    // 15. SAFE CALCULATOR
    // =====================================

    function calculateExpression(expression) {

        const tokens = expression.match(
            /(?:\d+\.?\d*|\.\d+)|[()+\-*/]/g
        );

        if (!tokens || tokens.join("") !== expression.replace(/\s/g, "")) {
            throw new Error("Invalid expression");
        }

        let position = 0;

        function parseExpression() {

            let value = parseTerm();

            while (
                tokens[position] === "+" ||
                tokens[position] === "-"
            ) {
                const operator = tokens[position++];

                const next = parseTerm();

                value = operator === "+"
                    ? value + next
                    : value - next;
            }

            return value;
        }

        function parseTerm() {

            let value = parseFactor();

            while (
                tokens[position] === "*" ||
                tokens[position] === "/"
            ) {
                const operator = tokens[position++];

                const next = parseFactor();

                if (operator === "/" && next === 0) {
                    throw new Error("Cannot divide by zero");
                }

                value = operator === "*"
                    ? value * next
                    : value / next;
            }

            return value;
        }

        function parseFactor() {

            if (tokens[position] === "-") {
                position++;
                return -parseFactor();
            }

            if (tokens[position] === "+") {
                position++;
                return parseFactor();
            }

            if (tokens[position] === "(") {
                position++;

                const value = parseExpression();

                if (tokens[position] !== ")") {
                    throw new Error("Missing bracket");
                }

                position++;

                return value;
            }

            const number = Number(tokens[position++]);

            if (!Number.isFinite(number)) {
                throw new Error("Invalid number");
            }

            return number;
        }

        const result = parseExpression();

        if (position !== tokens.length || !Number.isFinite(result)) {
            throw new Error("Invalid calculation");
        }

        return Number(result.toPrecision(12));
    }


    // =====================================
    // 16. APP SEARCH
    // =====================================

    const searchInput = document.getElementById("app-search");

    searchInput?.addEventListener("input", () => {

        const search = searchInput.value.toLowerCase();

        document.querySelectorAll(".launcher-apps button")
            .forEach(button => {

                const matches =
                    button.textContent.toLowerCase().includes(search);

                button.style.display = matches ? "flex" : "none";
            });
    });


    // =====================================
    // 17. APP LAUNCH BUTTONS
    // =====================================

    document.addEventListener("click", event => {

        const appButton = event.target.closest("[data-app]");

        if (!appButton) return;

        const app = appButton.dataset.app;

        if (app) {
            openApp(app);
        }
    });


    // =====================================
    // 18. POWER BUTTON
    // =====================================

    document.getElementById("power-button")
        ?.addEventListener("click", () => {

            const confirmed = confirm(
                "Return to the NEXUS OS welcome screen?"
            );

            if (!confirmed) return;

            startMenu.classList.add("hidden");

            document.querySelectorAll(".app-window")
                .forEach(element => element.remove());

            openWindows.clear();
            runningApps.replaceChildren();

            desktop.classList.add("hidden");
            startupScreen.classList.remove("hidden");

            setTimeout(() => {
                startupScreen.classList.add("hidden");
                desktop.classList.remove("hidden");
                updateClock();
            }, 3500);
        });


    // =====================================
    // 19. SYSTEM STATUS
    // =====================================

    function updateSystemStatus() {

        setText(
            "connection-status",
            navigator.onLine ? "Online" : "Offline"
        );

        setText(
            "platform-status",
            navigator.userAgent.includes("CrOS")
                ? "ChromeOS"
                : navigator.platform || "Browser"
        );

        setText("browser-status", "Ready");
    }

    window.addEventListener("online", updateSystemStatus);
    window.addEventListener("offline", updateSystemStatus);


    // =====================================
    // 20. INITIALIZATION
    // =====================================

    console.log("NEXUS OS initialized.");
    console.log("Version 1.0.0");

});
