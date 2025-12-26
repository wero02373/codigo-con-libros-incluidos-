const chatBox = document.getElementById("chat-box");
const userInputField = document.getElementById("user-input");
const typingIndicator = document.getElementById("typing-indicator");

function addMessage(sender, message) {
    const messageContainer = document.createElement('div');
    messageContainer.classList.add('message-container');
    messageContainer.classList.add(sender === 'user' ? 'message-user' : 'message-ai');

    const messageBubble = document.createElement('div');
    messageBubble.classList.add('message-bubble');

    // DETECCIÓN DE CÓDIGO
    if (message.includes("```")) {
        const parts = message.split("```");
        parts.forEach((part, index) => {
            if (index % 2 === 1) { 
                // ES UN BLOQUE DE CÓDIGO
                let lines = part.split('\n');
                // Detecta el lenguaje de la primera línea (ej: ```python)
                let lang = lines[0].trim().toUpperCase(); 
                if(!lang) lang = "CÓDIGO"; // Si no hay lenguaje, pone genérico

                let cleanCode = part.replace(/^[a-z]+\n/i, "").trim(); 

                const codeWindow = document.createElement('div');
                codeWindow.className = "code-window"; 
                
                codeWindow.innerHTML = `
                    <div class="window-header">
                        <div class="dots-container">
                            <div class="dot red"></div>
                            <div class="dot yellow"></div>
                            <div class="dot green"></div>
                        </div>
                        <span class="lang-label">${lang}</span>
                        <button class="copy-btn" onclick="navigator.clipboard.writeText(this.parentElement.nextElementSibling.innerText)">Copiar</button>
                    </div>
                    <pre><code>${cleanCode}</code></pre>
                `;
                messageBubble.appendChild(codeWindow);
            } else { 
                // ES TEXTO NORMAL
                const textDiv = document.createElement('div');
                textDiv.innerHTML = part.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
                messageBubble.appendChild(textDiv);
            }
        });
    } else {
        messageBubble.innerHTML = message.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
    }

    messageContainer.appendChild(messageBubble);
    chatBox.appendChild(messageContainer);
    chatBox.scrollTop = chatBox.scrollHeight;
}

async function sendMessage() {
    let userInput = userInputField.value.trim();
    if (userInput === "") return;
    addMessage('user', userInput);
    userInputField.value = "";
    userInputField.disabled = true;
    document.querySelector('button').disabled = true;
    typingIndicator.style.display = 'block';

    try {
        const response = await fetch('/api/gemini-chat', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: userInput })
        });
        const data = await response.json();
        typingIndicator.style.display = 'none';
        if (data.success) addMessage('ai', data.response);
        else addMessage('ai', "Error interno.");
    } catch (error) { typingIndicator.style.display = 'none'; addMessage('ai', "Error de conexión."); } 
    finally { userInputField.disabled = false; document.querySelector('button').disabled = false; userInputField.focus(); }
}
function handleKeyPress(event) { if (event.key === 'Enter') sendMessage(); }