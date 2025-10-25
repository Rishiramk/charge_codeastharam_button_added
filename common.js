document.addEventListener('DOMContentLoaded', function () {
    // --- Theme Toggle ---
    const themeToggleCard = document.getElementById('theme-toggle-card');
    const themeIcon = document.getElementById('theme-icon');
    const root = document.documentElement;

    const savedTheme = localStorage.getItem('theme') || 'light';
    root.setAttribute('data-theme', savedTheme);
    themeIcon.textContent = savedTheme === 'dark' ? '☀️' : '🌙';

    themeToggleCard.addEventListener('click', () => {
        const currentTheme = root.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', newTheme);
        themeIcon.textContent = newTheme === 'dark' ? '☀️' : '🌙';
        localStorage.setItem('theme', newTheme);
    });

    // --- Mode buttons ---
    const modeButtons = document.querySelectorAll('.mode-btn');
    const basicModeDiv = document.getElementById('basic-mode');
    const advancedModeDiv = document.getElementById('advanced-mode');

    modeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            modeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            if (btn.dataset.mode === 'basic') {
                basicModeDiv.style.display = 'block';
                advancedModeDiv.style.display = 'none';
            } else {
                basicModeDiv.style.display = 'none';
                advancedModeDiv.style.display = 'block';
            }
        });
    });

    // --- Fun facts fade loop animation ---
    const funFacts = document.querySelectorAll('.animated-fact');
    let currentIndex = 0;
    const fadeTime = 600;
    const displayTime = 7000;

    funFacts.forEach(fact => {
        fact.style.opacity = '0';
        fact.style.transition = `opacity ${fadeTime}ms ease-in-out`;
        fact.style.display = 'none';
    });

    function cycleFacts() {
        funFacts.forEach(f => {
            f.style.opacity = '0';
            f.style.display = 'none';
        });

        const current = funFacts[currentIndex];
        current.style.display = 'block';
        setTimeout(() => current.style.opacity = '1', 50);

        setTimeout(() => {
            current.style.opacity = '0';
            setTimeout(() => {
                current.style.display = 'none';
                currentIndex = (currentIndex + 1) % funFacts.length;
                cycleFacts();
            }, fadeTime);
        }, displayTime);
    }

    if (funFacts.length > 0) cycleFacts();

    // --- CodeMirror Editor for Python ---
    const editorElement = document.getElementById("python-editor");
    if (editorElement) {
        const editor = CodeMirror(editorElement, {
            value: ``,
            mode: "python",
            theme: "dracula",
            lineNumbers: true,
            tabSize: 4,
            indentUnit: 4,
        });

        const runBtn = document.getElementById("run-python");
        const outputBox = document.getElementById("python-output");

        runBtn.addEventListener("click", async () => {
            const code = editor.getValue().trim();
            outputBox.textContent = "⏳ Running your Python code...";
            outputBox.style.color = "#00ffb0";

            try {
                const response = await fetch("https://emkc.org/api/v2/piston/execute", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        language: "python",
                        version: "3.10.0",
                        files: [{ content: code }]
                    })
                });
                const data = await response.json();

                let outputText = "";
                if (data.run) {
                    const stdout = data.run.stdout?.trim();
                    const stderr = data.run.stderr?.trim();

                    if (stderr) {
                        outputText += "❌ Error:\n" + stderr + "\n\n";
                    }
                    if (stdout) {
                        outputText += "✅ Output:\n" + stdout;
                    }

                    if (!stdout && !stderr) {
                        outputText = "⚠️ No output or errors returned.";
                    }
                } else {
                    outputText = "⚠️ Unexpected API response.";
                }

                outputBox.textContent = outputText.trim();
                if (outputText.includes("Error") || outputText.includes("Traceback")) {
                    outputBox.style.color = "#ff6b6b";
                } else {
                    outputBox.style.color = "#00ffb0";
                }
            } catch (err) {
                outputBox.textContent = "❌ Error running code: " + err.message;
                outputBox.style.color = "#ff6b6b";
            }
        });
    }

    // --- AI Reflection Feedback ---
    const reviewButton = document.getElementById('review-reflection');
    const reflectionArea = document.querySelector('.reflection-area');
    const feedbackDiv = document.getElementById('ai-feedback');
    const feedbackContent = document.getElementById('ai-feedback-content');

    reviewButton.addEventListener('click', async () => {
        const reflectionText = reflectionArea.value.trim();

        if (!reflectionText) {
            feedbackDiv.style.display = 'block';
            feedbackContent.textContent = 'Write your thoughts first for AI review!';
            feedbackContent.style.color = '#ff6b6b';
            return;
        }

        feedbackDiv.style.display = 'block';
        feedbackContent.textContent = 'Analyzing...';

        try {
            const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": "Bearer YOUR_API_KEY",
                    "X-Title": "Physics Reflection Tool",
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: "deepseek/deepseek-chat-v3.1:free",
                    messages: [
                        {
                            role: "system",
                            content: "You are a physics tutor. Review a student’s explanation of work and friction for clarity and accuracy (max 100 words). Rate clarity (1–5), list strengths, check for accuracy, and suggest 1–2 improvements for a non-expert audience. Keep feedback concise and encouraging. Note: give the response in html div format"
                        },
                        {
                            role: "user",
                            content: `Student explanation: "${reflectionText}"`
                        }
                    ],
                    max_tokens: 150
                })
            });

            const data = await response.json();

            if (data.choices && data.choices[0]?.message?.content) {
                let htmlContent = data.choices[0].message.content.trim();
                htmlContent = htmlContent
                    .replace(/<\｜.*?\｜>/g, '')
                    .replace(/\\n/g, '')
                    .trim();
                feedbackContent.innerHTML = htmlContent;
                feedbackContent.style.color = '#3b82f6';
            } else {
                feedbackContent.innerHTML = '<div>⚠️ Unexpected API response format.</div>';
                feedbackContent.style.color = '#f08a5d';
            }
        } catch (err) {
            feedbackContent.textContent = '❌ Error fetching feedback: ' + err.message;
            feedbackContent.style.color = '#ff6b6b';
        }
    });
});
