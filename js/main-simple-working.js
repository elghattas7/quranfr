// Version simplifiée qui fonctionne à coup sûr
console.log('🚀 Lecteur de Coran - Version simplifiée qui fonctionne');

// Variables globales
let isInitialized = false;

function log(message) {
    console.log(`[CORAN] ${message}`);
}

function showLoading(show, message = 'Chargement...') {
    const loadingMessage = document.getElementById('loadingMessage');
    if (loadingMessage) {
        if (show) {
            loadingMessage.innerHTML = `<div class="spinner"></div><p>${message}</p>`;
            loadingMessage.style.display = 'flex';
        } else {
            loadingMessage.style.display = 'none';
        }
    }
}

function showError(message) {
    const loadingMessage = document.getElementById('loadingMessage');
    if (loadingMessage) {
        loadingMessage.innerHTML = `
            <div style="color: #e74c3c; text-align: center; padding: 20px;">
                <h3>❌ Erreur</h3>
                <p>${message}</p>
                <br>
                <button onclick="openPDFDirect()" style="background: #2c5530; color: white; border: none; padding: 10px 20px; border-radius: 4px; cursor: pointer; margin: 5px;">
                    📖 Ouvrir le PDF directement
                </button>
                <button onclick="location.reload()" style="background: #e74c3c; color: white; border: none; padding: 10px 20px; border-radius: 4px; cursor: pointer; margin: 5px;">
                    🔄 Actualiser
                </button>
            </div>
        `;
        loadingMessage.style.display = 'flex';
    }
}

function hideAllPDFElements() {
    const elements = ['pdfEmbed', 'pdfObject', 'pdfIframe', 'pdfFallback', 'pdfCanvas'];
    elements.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.style.display = 'none';
        }
    });
}

function showPDFElement(elementId) {
    hideAllPDFElements();
    const element = document.getElementById(elementId);
    if (element) {
        element.style.display = 'block';
        log(`Affichage de l'élément: ${elementId}`);
        return true;
    }
    return false;
}

async function testPDFAccess() {
    try {
        log('Test d\'accès au PDF...');
        const response = await fetch('quranFR.pdf', { method: 'HEAD' });
        
        if (response.ok) {
            const size = response.headers.get('content-length');
            log(`PDF accessible - Taille: ${size} bytes`);
            return true;
        } else {
            log(`PDF non accessible - Status: ${response.status}`);
            return false;
        }
    } catch (error) {
        log(`Erreur d'accès au PDF: ${error.message}`);
        return false;
    }
}

function tryEmbed() {
    return new Promise((resolve) => {
        log('Essai avec embed...');
        
        const embed = document.getElementById('pdfEmbed');
        if (!embed) {
            log('Élément embed non trouvé');
            resolve(false);
            return;
        }
        
        // Configurer l'embed
        embed.src = 'quranFR.pdf';
        embed.type = 'application/pdf';
        showPDFElement('pdfEmbed');
        
        // Tester après un délai
        setTimeout(() => {
            // Vérifier si l'embed a une taille raisonnable
            if (embed.offsetHeight > 100 && embed.offsetWidth > 100) {
                log('✅ Embed fonctionne');
                resolve(true);
            } else {
                log('❌ Embed ne fonctionne pas');
                resolve(false);
            }
        }, 3000); // Délai plus long pour laisser le temps au PDF de charger
    });
}

function tryObject() {
    return new Promise((resolve) => {
        log('Essai avec object...');
        
        const object = document.getElementById('pdfObject');
        if (!object) {
            log('Élément object non trouvé');
            resolve(false);
            return;
        }
        
        showPDFElement('pdfObject');
        
        setTimeout(() => {
            if (object.offsetHeight > 100 && object.offsetWidth > 100) {
                log('✅ Object fonctionne');
                resolve(true);
            } else {
                log('❌ Object ne fonctionne pas');
                resolve(false);
            }
        }, 3000);
    });
}

function tryIframe() {
    log('Essai avec iframe...');
    showPDFElement('pdfIframe');
    log('⚠️ Iframe utilisé (fonctionnalités limitées)');
    return Promise.resolve(true);
}

function showFallback() {
    log('Affichage du fallback');
    showPDFElement('pdfFallback');
    return true;
}

async function initializePDFReader() {
    if (isInitialized) {
        log('Déjà initialisé');
        return;
    }
    
    try {
        log('Début de l\'initialisation...');
        showLoading(true, 'Vérification du PDF...');
        
        // Vérifier l'accès au PDF
        const pdfAccessible = await testPDFAccess();
        if (!pdfAccessible) {
            showError('Le fichier PDF n\'est pas accessible. Vérifiez que le serveur fonctionne.');
            return;
        }
        
        showLoading(true, 'Initialisation du lecteur PDF...');
        
        // Essayer les différentes méthodes
        log('Essai des méthodes d\'affichage...');
        
        const embedWorks = await tryEmbed();
        if (embedWorks) {
            showLoading(false);
            updatePageInfo('Lecteur PDF natif (Embed)');
            isInitialized = true;
            return;
        }
        
        const objectWorks = await tryObject();
        if (objectWorks) {
            showLoading(false);
            updatePageInfo('Lecteur PDF natif (Object)');
            isInitialized = true;
            return;
        }
        
        const iframeWorks = tryIframe();
        if (iframeWorks) {
            showLoading(false);
            updatePageInfo('Lecteur PDF (Iframe - fonctionnalités limitées)');
            isInitialized = true;
            return;
        }
        
        // Si rien ne fonctionne, afficher le fallback
        showLoading(false);
        showFallback();
        updatePageInfo('Liens de téléchargement');
        isInitialized = true;
        
    } catch (error) {
        log(`Erreur lors de l'initialisation: ${error.message}`);
        showError(`Erreur lors de l'initialisation: ${error.message}`);
    }
}

function updatePageInfo(method = '') {
    const pageInfo = document.getElementById('pageInfo');
    if (pageInfo) {
        pageInfo.textContent = method ? `${method} - Coran complet (1235 pages)` : 'Coran complet (1235 pages)';
    }
    
    // Désactiver les contrôles de navigation car on utilise les méthodes natives
    const controls = ['prevPage', 'nextPage', 'pageInput', 'goToPage', 'zoomIn', 'zoomOut'];
    controls.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.disabled = true;
            element.title = 'Navigation non disponible avec le lecteur PDF natif';
        }
    });
    
    const zoomLevel = document.getElementById('zoomLevel');
    if (zoomLevel) {
        zoomLevel.textContent = 'Auto';
    }
}

// Fonctions utilitaires globales
function openPDFDirect() {
    log('Ouverture directe du PDF');
    window.open('quranFR.pdf', '_blank');
}

function downloadPDF() {
    log('Téléchargement du PDF');
    const link = document.createElement('a');
    link.href = 'quranFR.pdf';
    link.download = 'Le-Noble-Coran-Francais.pdf';
    link.click();
}

function toggleFullscreen() {
    const pdfContainer = document.querySelector('.pdf-container');
    if (!pdfContainer) return;
    
    if (!document.fullscreenElement) {
        pdfContainer.requestFullscreen().catch(err => {
            log(`Erreur plein écran: ${err.message}`);
        });
    } else {
        document.exitFullscreen();
    }
}

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    log('DOM chargé');
    
    // Vérifier les éléments essentiels
    const requiredElements = ['loadingMessage', 'pdfEmbed', 'pdfObject', 'pdfIframe', 'pdfFallback'];
    const missingElements = requiredElements.filter(id => !document.getElementById(id));
    
    if (missingElements.length > 0) {
        log(`Éléments manquants: ${missingElements.join(', ')}`);
        showError(`Éléments HTML manquants: ${missingElements.join(', ')}`);
        return;
    }
    
    // Configurer les événements de base
    const startReadingBtn = document.getElementById('startReading');
    if (startReadingBtn) {
        startReadingBtn.onclick = () => {
            const lectureSection = document.getElementById('lecture');
            if (lectureSection) {
                lectureSection.scrollIntoView({ behavior: 'smooth' });
            }
        };
    }
    
    const fullscreenBtn = document.getElementById('fullscreen');
    if (fullscreenBtn) {
        fullscreenBtn.onclick = toggleFullscreen;
    }
    
    log('Événements configurés');
    
    // Vérifier le protocole
    if (window.location.protocol === 'file:') {
        showError('Veuillez utiliser http://localhost:8000 au lieu d\'ouvrir le fichier directement');
        return;
    }
    
    // Initialiser le lecteur après un délai
    setTimeout(() => {
        log('Lancement de l\'initialisation...');
        initializePDFReader();
    }, 1000);
});

// Gestion des erreurs globales
window.addEventListener('error', (e) => {
    log(`Erreur globale: ${e.error?.message || e.message}`);
});

window.addEventListener('unhandledrejection', (e) => {
    log(`Promise rejetée: ${e.reason}`);
});

log('Script chargé');
