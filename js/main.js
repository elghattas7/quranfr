// Configuration PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// Vérification que PDF.js est chargé
console.log('PDF.js version:', pdfjsLib.version);
console.log('PDF.js disponible:', typeof pdfjsLib !== 'undefined');

class CoranReader {
    constructor() {
        this.pdfDoc = null;
        this.currentPage = 1;
        this.totalPages = 0;
        this.scale = 1.0;
        this.canvas = document.getElementById('pdfCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.isLoading = false;
        
        this.initializeElements();
        this.bindEvents();
        this.loadPDF();
    }
    
    initializeElements() {
        this.elements = {
            prevBtn: document.getElementById('prevPage'),
            nextBtn: document.getElementById('nextPage'),
            pageInfo: document.getElementById('pageInfo'),
            pageInput: document.getElementById('pageInput'),
            goToPageBtn: document.getElementById('goToPage'),
            zoomInBtn: document.getElementById('zoomIn'),
            zoomOutBtn: document.getElementById('zoomOut'),
            zoomLevel: document.getElementById('zoomLevel'),
            fullscreenBtn: document.getElementById('fullscreen'),
            loadingMessage: document.getElementById('loadingMessage'),
            startReadingBtn: document.getElementById('startReading'),
            menuToggle: document.getElementById('menuToggle'),
            navList: document.querySelector('.nav-list')
        };
    }
    
    bindEvents() {
        // Navigation
        this.elements.prevBtn.addEventListener('click', () => this.previousPage());
        this.elements.nextBtn.addEventListener('click', () => this.nextPage());
        this.elements.goToPageBtn.addEventListener('click', () => this.goToPage());
        this.elements.pageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.goToPage();
        });
        
        // Zoom
        this.elements.zoomInBtn.addEventListener('click', () => this.zoomIn());
        this.elements.zoomOutBtn.addEventListener('click', () => this.zoomOut());
        
        // Plein écran
        this.elements.fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        
        // Navigation mobile
        this.elements.menuToggle.addEventListener('click', () => this.toggleMenu());
        
        // Bouton commencer la lecture
        this.elements.startReadingBtn.addEventListener('click', () => {
            document.getElementById('lecture').scrollIntoView({ behavior: 'smooth' });
        });
        
        // Navigation au clavier
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        // Gestion du redimensionnement
        window.addEventListener('resize', () => this.debounce(() => this.renderPage(), 250));
        
        // Navigation smooth pour les liens
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });
    }
    
    async loadPDF() {
        try {
            this.showLoading(true);
            console.log('Chargement du PDF...');

            // Configuration pour éviter les problèmes CORS
            const loadingTask = pdfjsLib.getDocument({
                url: './quranFR.pdf',
                cMapUrl: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/cmaps/',
                cMapPacked: true,
                standardFontDataUrl: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/standard_fonts/',
                verbosity: pdfjsLib.VerbosityLevel.ERRORS
            });

            this.pdfDoc = await loadingTask.promise;
            this.totalPages = this.pdfDoc.numPages;

            console.log(`PDF chargé avec succès. ${this.totalPages} pages.`);

            this.updatePageInfo();
            this.elements.pageInput.max = this.totalPages;
            await this.renderPage();
            this.showLoading(false);

        } catch (error) {
            console.error('Erreur lors du chargement du PDF:', error);
            console.error('Détails de l\'erreur:', error.message);
            this.showError(`Erreur lors du chargement du Coran: ${error.message}. Veuillez actualiser la page.`);
        }
    }
    
    async renderPage() {
        if (!this.pdfDoc || this.isLoading) return;

        try {
            this.isLoading = true;
            console.log(`Rendu de la page ${this.currentPage}...`);

            const page = await this.pdfDoc.getPage(this.currentPage);

            // Calculer la taille optimale
            const viewport = page.getViewport({ scale: 1 });
            const containerWidth = this.canvas.parentElement.clientWidth - 32; // padding
            const containerHeight = window.innerHeight * 0.7;

            // Ajuster l'échelle pour s'adapter au conteneur
            const scaleX = containerWidth / viewport.width;
            const scaleY = containerHeight / viewport.height;
            const autoScale = Math.min(scaleX, scaleY, 2.0); // Maximum 2x

            const finalScale = this.scale * autoScale;
            const scaledViewport = page.getViewport({ scale: finalScale });

            // Configurer le canvas
            this.canvas.width = scaledViewport.width;
            this.canvas.height = scaledViewport.height;
            this.canvas.style.width = scaledViewport.width + 'px';
            this.canvas.style.height = scaledViewport.height + 'px';

            // Effacer le canvas
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

            // Rendu de la page
            const renderContext = {
                canvasContext: this.ctx,
                viewport: scaledViewport
            };

            await page.render(renderContext).promise;
            console.log(`Page ${this.currentPage} rendue avec succès`);
            this.updateControls();

        } catch (error) {
            console.error('Erreur lors du rendu de la page:', error);
            console.error('Détails:', error.message);
            this.showError(`Erreur lors de l'affichage de la page ${this.currentPage}: ${error.message}`);
        } finally {
            this.isLoading = false;
        }
    }
    
    updatePageInfo() {
        this.elements.pageInfo.textContent = `Page ${this.currentPage} sur ${this.totalPages}`;
        this.elements.pageInput.value = this.currentPage;
    }
    
    updateControls() {
        this.elements.prevBtn.disabled = this.currentPage <= 1;
        this.elements.nextBtn.disabled = this.currentPage >= this.totalPages;
        this.elements.zoomLevel.textContent = Math.round(this.scale * 100) + '%';
        this.updatePageInfo();
    }
    
    async previousPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            await this.renderPage();
        }
    }
    
    async nextPage() {
        if (this.currentPage < this.totalPages) {
            this.currentPage++;
            await this.renderPage();
        }
    }
    
    async goToPage() {
        const pageNum = parseInt(this.elements.pageInput.value);
        if (pageNum >= 1 && pageNum <= this.totalPages && pageNum !== this.currentPage) {
            this.currentPage = pageNum;
            await this.renderPage();
        }
    }
    
    async zoomIn() {
        if (this.scale < 3.0) {
            this.scale += 0.25;
            await this.renderPage();
        }
    }
    
    async zoomOut() {
        if (this.scale > 0.5) {
            this.scale -= 0.25;
            await this.renderPage();
        }
    }
    
    toggleFullscreen() {
        const pdfContainer = document.querySelector('.pdf-container');
        
        if (!document.fullscreenElement) {
            pdfContainer.requestFullscreen().catch(err => {
                console.error('Erreur plein écran:', err);
            });
        } else {
            document.exitFullscreen();
        }
    }
    
    toggleMenu() {
        this.elements.navList.classList.toggle('active');
    }
    
    handleKeyboard(e) {
        // Éviter les conflits avec les champs de saisie
        if (e.target.tagName === 'INPUT') return;
        
        switch(e.key) {
            case 'ArrowLeft':
            case 'ArrowUp':
                e.preventDefault();
                this.previousPage();
                break;
            case 'ArrowRight':
            case 'ArrowDown':
                e.preventDefault();
                this.nextPage();
                break;
            case '+':
            case '=':
                e.preventDefault();
                this.zoomIn();
                break;
            case '-':
                e.preventDefault();
                this.zoomOut();
                break;
            case 'f':
            case 'F11':
                e.preventDefault();
                this.toggleFullscreen();
                break;
        }
    }
    
    showLoading(show) {
        this.elements.loadingMessage.style.display = show ? 'flex' : 'none';
        this.canvas.style.display = show ? 'none' : 'block';
    }
    
    showError(message) {
        this.elements.loadingMessage.innerHTML = `
            <div style="color: #e74c3c; text-align: center;">
                <h3>❌ Erreur</h3>
                <p>${message}</p>
                <button onclick="location.reload()" style="margin-top: 1rem; padding: 0.5rem 1rem; background: #e74c3c; color: white; border: none; border-radius: 4px; cursor: pointer;">
                    Actualiser la page
                </button>
            </div>
        `;
        this.elements.loadingMessage.style.display = 'flex';
    }
    
    // Utilitaire pour debounce
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Initialisation quand le DOM est prêt
document.addEventListener('DOMContentLoaded', () => {
    console.log('Initialisation du lecteur de Coran...');
    new CoranReader();
});

// Gestion des erreurs globales
window.addEventListener('error', (e) => {
    console.error('Erreur globale:', e.error);
});

// Service Worker pour le cache (optionnel)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => console.log('SW registered'))
            .catch(registrationError => console.log('SW registration failed'));
    });
}
