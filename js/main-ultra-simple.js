// Version ultra-simplifiée du lecteur de Coran
console.log('🚀 Lecteur de Coran - Version ultra-simple');

let pdfDoc = null;
let currentPage = 1;
let totalPages = 0;
let scale = 1.0;

// Éléments DOM
const canvas = document.getElementById('pdfCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;
const loadingMessage = document.getElementById('loadingMessage');

function showMessage(html) {
    if (loadingMessage) {
        loadingMessage.innerHTML = html;
        loadingMessage.style.display = 'flex';
    }
    if (canvas) {
        canvas.style.display = 'none';
    }
}

function hideMessage() {
    if (loadingMessage) {
        loadingMessage.style.display = 'none';
    }
    if (canvas) {
        canvas.style.display = 'block';
    }
}

async function loadPDF() {
    try {
        showMessage('<div class="spinner"></div><p>Chargement du Coran...</p>');
        
        console.log('📖 Début du chargement du PDF');
        
        // Vérifier PDF.js
        if (typeof pdfjsLib === 'undefined') {
            throw new Error('PDF.js n\'est pas disponible');
        }
        
        // Configurer le worker
        if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
            pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        }
        
        console.log('✅ PDF.js configuré');

        // Essayer plusieurs méthodes de chargement
        const pdfPaths = [
            'quranFR.pdf',
            './quranFR.pdf',
            '/quranFR.pdf',
            window.location.origin + '/quranFR.pdf'
        ];

        let loadSuccess = false;
        let lastError = null;

        for (const pdfPath of pdfPaths) {
            try {
                console.log('📍 Essai du chemin:', pdfPath);

                // Méthode 1: Chargement direct avec PDF.js
                const loadingTask = pdfjsLib.getDocument(pdfPath);
                pdfDoc = await loadingTask.promise;

                console.log('✅ Succès avec le chemin:', pdfPath);
                loadSuccess = true;
                break;

            } catch (error) {
                console.log('❌ Échec avec le chemin:', pdfPath, error.message);
                lastError = error;

                // Méthode 2: Essayer avec fetch + ArrayBuffer
                try {
                    console.log('🔄 Essai avec fetch pour:', pdfPath);
                    const response = await fetch(pdfPath);
                    if (!response.ok) throw new Error(`HTTP ${response.status}`);

                    const arrayBuffer = await response.arrayBuffer();
                    const loadingTask = pdfjsLib.getDocument(arrayBuffer);
                    pdfDoc = await loadingTask.promise;

                    console.log('✅ Succès avec fetch pour:', pdfPath);
                    loadSuccess = true;
                    break;

                } catch (fetchError) {
                    console.log('❌ Échec fetch pour:', pdfPath, fetchError.message);
                    lastError = fetchError;
                }
            }
        }

        if (!loadSuccess) {
            throw lastError || new Error('Impossible de charger le PDF avec tous les chemins testés');
        }
        totalPages = pdfDoc.numPages;
        
        console.log(`✅ PDF chargé - ${totalPages} pages`);
        
        // Mettre à jour l'interface
        updatePageInfo();
        const pageInput = document.getElementById('pageInput');
        if (pageInput) pageInput.max = totalPages;
        
        // Rendre la première page
        await renderPage();
        hideMessage();
        
    } catch (error) {
        console.error('❌ Erreur:', error);
        showMessage(`
            <div style="color: #e74c3c; text-align: center;">
                <h3>❌ Erreur</h3>
                <p>Impossible de charger le Coran</p>
                <p style="font-size: 0.9em; color: #666;">${error.message}</p>
                <button onclick="location.reload()" style="margin-top: 1rem; padding: 0.5rem 1rem; background: #e74c3c; color: white; border: none; border-radius: 4px; cursor: pointer;">
                    Actualiser la page
                </button>
            </div>
        `);
    }
}

async function renderPage() {
    if (!pdfDoc || !canvas || !ctx) return;
    
    try {
        console.log(`🎨 Rendu page ${currentPage}`);
        
        const page = await pdfDoc.getPage(currentPage);
        const viewport = page.getViewport({ scale: 1 });
        
        // Calculer l'échelle pour s'adapter au conteneur
        const container = canvas.parentElement;
        const maxWidth = container.clientWidth - 40;
        const autoScale = Math.min(maxWidth / viewport.width, 1.5);
        const finalScale = scale * autoScale;
        
        const scaledViewport = page.getViewport({ scale: finalScale });
        
        // Configurer le canvas
        canvas.width = scaledViewport.width;
        canvas.height = scaledViewport.height;
        canvas.style.width = scaledViewport.width + 'px';
        canvas.style.height = scaledViewport.height + 'px';
        
        // Effacer et rendre
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        await page.render({
            canvasContext: ctx,
            viewport: scaledViewport
        }).promise;
        
        console.log(`✅ Page ${currentPage} rendue`);
        updateControls();
        
    } catch (error) {
        console.error('❌ Erreur rendu:', error);
        showMessage(`
            <div style="color: #e74c3c; text-align: center;">
                <h3>❌ Erreur</h3>
                <p>Impossible d'afficher la page ${currentPage}</p>
                <p style="font-size: 0.9em; color: #666;">${error.message}</p>
            </div>
        `);
    }
}

function updatePageInfo() {
    const pageInfo = document.getElementById('pageInfo');
    if (pageInfo) {
        pageInfo.textContent = `Page ${currentPage} sur ${totalPages}`;
    }
    
    const pageInput = document.getElementById('pageInput');
    if (pageInput) {
        pageInput.value = currentPage;
    }
}

function updateControls() {
    const prevBtn = document.getElementById('prevPage');
    const nextBtn = document.getElementById('nextPage');
    const zoomLevel = document.getElementById('zoomLevel');
    
    if (prevBtn) prevBtn.disabled = currentPage <= 1;
    if (nextBtn) nextBtn.disabled = currentPage >= totalPages;
    if (zoomLevel) zoomLevel.textContent = Math.round(scale * 100) + '%';
    
    updatePageInfo();
}

// Fonctions de navigation
async function previousPage() {
    if (currentPage > 1) {
        currentPage--;
        await renderPage();
    }
}

async function nextPage() {
    if (currentPage < totalPages) {
        currentPage++;
        await renderPage();
    }
}

async function goToPage() {
    const pageInput = document.getElementById('pageInput');
    if (!pageInput) return;
    
    const pageNum = parseInt(pageInput.value);
    if (pageNum >= 1 && pageNum <= totalPages && pageNum !== currentPage) {
        currentPage = pageNum;
        await renderPage();
    }
}

async function zoomIn() {
    if (scale < 3.0) {
        scale += 0.25;
        await renderPage();
    }
}

async function zoomOut() {
    if (scale > 0.5) {
        scale -= 0.25;
        await renderPage();
    }
}

function toggleFullscreen() {
    const pdfContainer = document.querySelector('.pdf-container');
    if (!pdfContainer) return;
    
    if (!document.fullscreenElement) {
        pdfContainer.requestFullscreen().catch(console.error);
    } else {
        document.exitFullscreen();
    }
}

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎯 DOM chargé');
    
    // Attendre un peu pour que PDF.js soit complètement chargé
    setTimeout(() => {
        // Vérifier les éléments essentiels
        if (!canvas) {
            console.error('❌ Canvas non trouvé');
            return;
        }
        
        // Configurer les événements
        const prevBtn = document.getElementById('prevPage');
        const nextBtn = document.getElementById('nextPage');
        const pageInput = document.getElementById('pageInput');
        const goToPageBtn = document.getElementById('goToPage');
        const zoomInBtn = document.getElementById('zoomIn');
        const zoomOutBtn = document.getElementById('zoomOut');
        const fullscreenBtn = document.getElementById('fullscreen');
        const startReadingBtn = document.getElementById('startReading');
        
        if (prevBtn) prevBtn.onclick = previousPage;
        if (nextBtn) nextBtn.onclick = nextPage;
        if (goToPageBtn) goToPageBtn.onclick = goToPage;
        if (pageInput) pageInput.onkeypress = (e) => e.key === 'Enter' && goToPage();
        if (zoomInBtn) zoomInBtn.onclick = zoomIn;
        if (zoomOutBtn) zoomOutBtn.onclick = zoomOut;
        if (fullscreenBtn) fullscreenBtn.onclick = toggleFullscreen;
        
        if (startReadingBtn) {
            startReadingBtn.onclick = () => {
                const lectureSection = document.getElementById('lecture');
                if (lectureSection) {
                    lectureSection.scrollIntoView({ behavior: 'smooth' });
                }
            };
        }
        
        // Navigation clavier
        document.onkeydown = (e) => {
            if (e.target.tagName === 'INPUT') return;
            
            switch(e.key) {
                case 'ArrowLeft':
                case 'ArrowUp':
                    e.preventDefault();
                    previousPage();
                    break;
                case 'ArrowRight':
                case 'ArrowDown':
                    e.preventDefault();
                    nextPage();
                    break;
                case '+':
                case '=':
                    e.preventDefault();
                    zoomIn();
                    break;
                case '-':
                    e.preventDefault();
                    zoomOut();
                    break;
            }
        };
        
        console.log('✅ Événements configurés');
        
        // Charger le PDF
        loadPDF();
        
    }, 500); // Attendre 500ms
});

// Gestion des erreurs
window.onerror = (msg, url, line, col, error) => {
    console.error('❌ Erreur globale:', msg, error);
};

window.onunhandledrejection = (e) => {
    console.error('❌ Promise rejetée:', e.reason);
};
