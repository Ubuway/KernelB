// Kernel Browser - Основной скрипт
class KernelBrowser {
    constructor() {
        this.tabs = [];
        this.currentTab = null;
        this.tabCounter = 0;
        this.quickLinks = [
            { name: 'Google', url: 'https://google.com', icon: 'fab fa-google' },
            { name: 'YouTube', url: 'https://youtube.com', icon: 'fab fa-youtube' },
            { name: 'GitHub', url: 'https://github.com', icon: 'fab fa-github' },
            { name: 'Яндекс', url: 'https://yandex.ru', icon: 'fab fa-yandex' },
            { name: 'Bing', url: 'https://bing.com', icon: 'fab fa-microsoft' },
            { name: 'Wikipedia', url: 'https://wikipedia.org', icon: 'fas fa-book' }
        ];
        
        this.init();
    }
    
    init() {
        this.setupQuickLinks();
        this.setupEventListeners();
        this.createNewTab(); // Первая вкладка
        this.setupKeyboardShortcuts();
        
        console.log('Kernel Browser готов к работе');
    }
    
    setupQuickLinks() {
        const container = document.getElementById('quickLinks');
        if (!container) return;
        
        container.innerHTML = '';
        
        this.quickLinks.forEach(link => {
            const item = document.createElement('a');
            item.className = 'quick-item';
            item.href = '#';
            item.innerHTML = `
                <i class="${link.icon} quick-icon"></i>
                <span class="quick-name">${link.name}</span>
            `;
            
            item.addEventListener('click', (e) => {
                e.preventDefault();
                this.navigate(link.url);
            });
            
            container.appendChild(item);
        });
    }
    
    setupEventListeners() {
        // Навигационные кнопки
        document.getElementById('backBtn').addEventListener('click', () => this.goBack());
        document.getElementById('forwardBtn').addEventListener('click', () => this.goForward());
        document.getElementById('reloadBtn').addEventListener('click', () => this.reload());
        document.getElementById('homeBtn').addEventListener('click', () => this.goHome());
        document.getElementById('newTabBtn').addEventListener('click', () => this.createNewTab());
        document.getElementById('addTabBtn').addEventListener('click', () => this.createNewTab());
        
        // Поисковые строки
        const searchInput = document.getElementById('searchInput');
        const startInput = document.getElementById('startInput');
        
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.navigate(searchInput.value);
        });
        
        startInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.navigate(startInput.value);
        });
        
        // Меню
        document.getElementById('menuBtn').addEventListener('click', (e) => {
            this.showContextMenu(e);
        });
        
        // Закрытие меню по клику
        document.addEventListener('click', () => {
            this.hideContextMenu();
        });
    }
    
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + T - Новая вкладка
            if ((e.ctrlKey || e.metaKey) && e.key === 't') {
                e.preventDefault();
                this.createNewTab();
            }
            
            // Ctrl/Cmd + W - Закрыть вкладку
            if ((e.ctrlKey || e.metaKey) && e.key === 'w') {
                e.preventDefault();
                this.closeCurrentTab();
            }
            
            // Ctrl/Cmd + Tab - Следующая вкладка
            if ((e.ctrlKey || e.metaKey) && e.key === 'Tab' && !e.shiftKey) {
                e.preventDefault();
                this.nextTab();
            }
            
            // Ctrl/Cmd + Shift + Tab - Предыдущая вкладка
            if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'Tab') {
                e.preventDefault();
                this.previousTab();
            }
            
            // F5 - Обновить
            if (e.key === 'F5') {
                e.preventDefault();
                this.reload();
            }
            
            // Alt + ← - Назад
            if (e.altKey && e.key === 'ArrowLeft') {
                e.preventDefault();
                this.goBack();
            }
            
            // Alt + → - Вперед
            if (e.altKey && e.key === 'ArrowRight') {
                e.preventDefault();
                this.goForward();
            }
            
            // Ctrl/Cmd + L - Фокус на поиск
            if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
                e.preventDefault();
                this.focusSearch();
            }
        });
    }
    
    createNewTab(url = '', focus = true) {
        this.tabCounter++;
        const tabId = `tab-${this.tabCounter}`;
        
        // Создаем элемент вкладки
        const tabElement = document.createElement('div');
        tabElement.className = 'tab';
        tabElement.dataset.tabId = tabId;
        tabElement.innerHTML = `
            <div class="tab-favicon"></div>
            <span class="tab-title">${url ? 'Загрузка...' : 'Новая вкладка'}</span>
            <button class="tab-close">×</button>
        `;
        
        // Обработчики вкладки
        tabElement.addEventListener('click', (e) => {
            if (!e.target.classList.contains('tab-close')) {
                this.switchTab(tabId);
            }
        });
        
        tabElement.querySelector('.tab-close').addEventListener('click', (e) => {
            e.stopPropagation();
            this.closeTab(tabId);
        });
        
        // Добавляем в DOM
        const tabsBar = document.getElementById('tabsBar');
        const addBtn = document.getElementById('addTabBtn');
        tabsBar.insertBefore(tabElement, addBtn);
        
        // Создаем объект вкладки
        const tab = {
            id: tabId,
            element: tabElement,
            url: url || '',
            title: 'Новая вкладка',
            history: [],
            historyIndex: -1,
            isStartPage: !url
        };
        
        this.tabs.push(tab);
        
        // Если есть URL - загружаем
        if (url) {
            this.loadTab(tabId, url);
        }
        
        // Переключаемся на новую вкладку
        if (focus) {
            this.switchTab(tabId);
        }
        
        return tabId;
    }
    
    switchTab(tabId) {
        const tab = this.tabs.find(t => t.id === tabId);
        if (!tab) return;
        
        // Обновляем UI вкладок
        this.tabs.forEach(t => {
            t.element.classList.remove('active');
        });
        tab.element.classList.add('active');
        
        this.currentTab = tab;
        
        // Показываем контент вкладки
        this.showTabContent(tab);
        
        // Обновляем поисковую строку
        document.getElementById('searchInput').value = tab.url;
        
        // Обновляем статус
        this.updateStatus('Переключено');
        
        // Обновляем кнопки навигации
        this.updateNavButtons();
    }
    
    showTabContent(tab) {
        const startPage = document.getElementById('startPage');
        const browserFrame = document.getElementById('browserFrame');
        
        if (tab.isStartPage) {
            // Показываем стартовую страницу
            startPage.style.display = 'flex';
            browserFrame.classList.remove('active');
        } else {
            // Показываем iframe
            startPage.style.display = 'none';
            browserFrame.classList.add('active');
            
            // Если iframe еще не загружен нужный URL
            if (browserFrame.src !== tab.url) {
                browserFrame.src = tab.url;
            }
        }
    }
    
    loadTab(tabId, input) {
        const tab = this.tabs.find(t => t.id === tabId);
        if (!tab) return;
        
        const url = this.parseUrl(input);
        if (!url) return;
        
        // Добавляем в историю
        if (tab.url && tab.url !== url) {
            tab.history.push(tab.url);
            tab.historyIndex = tab.history.length - 1;
        }
        
        tab.url = url;
        tab.isStartPage = false;
        
        // Обновляем заголовок вкладки
        const domain = this.getDomain(url);
        tab.element.querySelector('.tab-title').textContent = domain;
        tab.element.querySelector('.tab-favicon').innerHTML = `<i class="fas fa-globe"></i>`;
        
        // Обновляем поисковую строку
        document.getElementById('searchInput').value = url;
        
        // Обновляем статус
        this.updateStatus('Загрузка...');
        
        // Загружаем в iframe
        const browserFrame = document.getElementById('browserFrame');
        browserFrame.src = url;
        
        // Слушаем загрузку iframe
        browserFrame.onload = () => {
            try {
                // Пытаемся получить favicon
                const favicon = this.extractFavicon(browserFrame);
                if (favicon) {
                    tab.element.querySelector('.tab-favicon').innerHTML = 
                        `<img src="${favicon}" class="tab-favicon" alt="">`;
                }
                
                // Обновляем заголовок
                const title = browserFrame.contentDocument?.title || domain;
                tab.title = title;
                tab.element.querySelector('.tab-title').textContent = 
                    title.length > 20 ? title.substring(0, 20) + '...' : title;
                
                // Обновляем статус бар
                document.getElementById('pageTitle').textContent = title;
                
                this.updateStatus('Готов');
            } catch (e) {
                // Если нет доступа к iframe (CORS)
                tab.title = domain;
                this.updateStatus('Загружено');
            }
        };
        
        browserFrame.onerror = () => {
            tab.element.querySelector('.tab-title').textContent = 'Ошибка';
            this.showNotification('Не удалось загрузить страницу', 'error');
            this.updateStatus('Ошибка');
        };
    }
    
    parseUrl(input) {
        if (!input || input.trim() === '') return '';
        
        input = input.trim();
        
        // Очищаем от лишних пробелов
        input = input.replace(/\s+/g, ' ');
        
        // Специальные страницы
        if (input === 'about:blank' || input === 'about:home') {
            return '';
        }
        
        // Уже валидный URL
        if (input.startsWith('http://') || input.startsWith('https://')) {
            return input;
        }
        
        // Проверяем, похоже ли на домен
        const domainPattern = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
        
        if (domainPattern.test(input) && !input.includes(' ')) {
            return 'https://' + input;
        }
        
        // Поисковый запрос (используем Google)
        return 'https://www.google.com/search?q=' + encodeURIComponent(input);
    }
    
    getDomain(url) {
        try {
            const urlObj = new URL(url);
            let domain = urlObj.hostname;
            
            // Убираем www.
            if (domain.startsWith('www.')) {
                domain = domain.substring(4);
            }
            
            return domain;
        } catch {
            return url;
        }
    }
    
    extractFavicon(iframe) {
        try {
            const doc = iframe.contentDocument;
            const links = doc.querySelectorAll('link[rel*="icon"]');
            
            for (const link of links) {
                if (link.href) {
                    return link.href;
                }
            }
            
            // Если нет favicon, возвращаем стандартный
            return null;
        } catch {
            return null;
        }
    }
    
    navigate(url) {
        if (!this.currentTab) {
            this.createNewTab(url);
            return;
        }
        
        this.loadTab(this.currentTab.id, url);
    }
    
    goBack() {
        if (!this.currentTab || this.currentTab.historyIndex < 0) return;
        
        this.currentTab.historyIndex--;
        const url = this.currentTab.history[this.currentTab.historyIndex];
        
        if (url) {
            this.loadTab(this.currentTab.id, url);
        }
        
        this.updateNavButtons();
    }
    
    goForward() {
        if (!this.currentTab || this.currentTab.historyIndex >= this.currentTab.history.length - 1) return;
        
        this.currentTab.historyIndex++;
        const url = this.currentTab.history[this.currentTab.historyIndex];
        
        if (url) {
            this.loadTab(this.currentTab.id, url);
        }
        
        this.updateNavButtons();
    }
    
    reload() {
        if (!this.currentTab || !this.currentTab.url) return;
        
        const browserFrame = document.getElementById('browserFrame');
        browserFrame.src = browserFrame.src;
        this.updateStatus('Обновление...');
    }
    
    goHome() {
        if (!this.currentTab) return;
        
        this.currentTab.isStartPage = true;
        this.currentTab.url = '';
        this.showTabContent(this.currentTab);
        document.getElementById('searchInput').value = '';
        document.getElementById('startInput').value = '';
        document.getElementById('startInput').focus();
        this.updateStatus('Домашняя страница');
    }
    
    closeTab(tabId) {
        if (this.tabs.length <= 1) {
            this.showNotification('Нельзя закрыть последнюю вкладку', 'warning');
            return;
        }
        
        const index = this.tabs.findIndex(t => t.id === tabId);
        if (index === -1) return;
        
        // Удаляем из DOM
        this.tabs[index].element.remove();
        
        // Удаляем из массива
        this.tabs.splice(index, 1);
        
        // Если закрыли текущую вкладку, переключаемся на другую
        if (this.currentTab?.id === tabId) {
            const newIndex = Math.max(0, index - 1);
            if (this.tabs[newIndex]) {
                this.switchTab(this.tabs[newIndex].id);
            }
        }
        
        this.showNotification('Вкладка закрыта');
    }
    
    closeCurrentTab() {
        if (this.currentTab) {
            this.closeTab(this.currentTab.id);
        }
    }
    
    nextTab() {
        if (this.tabs.length <= 1) return;
        
        const currentIndex = this.tabs.findIndex(t => t.id === this.currentTab.id);
        const nextIndex = (currentIndex + 1) % this.tabs.length;
        
        this.switchTab(this.tabs[nextIndex].id);
    }
    
    previousTab() {
        if (this.tabs.length <= 1) return;
        
        const currentIndex = this.tabs.findIndex(t => t.id === this.currentTab.id);
        const prevIndex = currentIndex > 0 ? currentIndex - 1 : this.tabs.length - 1;
        
        this.switchTab(this.tabs[prevIndex].id);
    }
    
    focusSearch() {
        document.getElementById('searchInput').focus();
        document.getElementById('searchInput').select();
    }
    
    updateNavButtons() {
        if (!this.currentTab) return;
        
        const backBtn = document.getElementById('backBtn');
        const forwardBtn = document.getElementById('forwardBtn');
        
        backBtn.disabled = this.currentTab.historyIndex < 0;
        forwardBtn.disabled = this.currentTab.historyIndex >= this.currentTab.history.length - 1;
    }
    
    updateStatus(message) {
        const statusElement = document.getElementById('statusText');
        if (statusElement) {
            statusElement.textContent = message;
        }
    }
    
    showNotification(message, type = 'info') {
        // Создаем уведомление
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.position = 'fixed';
        notification.style.bottom = '20px';
        notification.style.right = '20px';
        notification.style.background = 'var(--black-3)';
        notification.style.color = 'var(--white-90)';
        notification.style.padding = '12px 20px';
        notification.style.borderRadius = '10px';
        notification.style.border = '1px solid var(--black-4)';
        notification.style.boxShadow = 'var(--shadow-lg)';
        notification.style.zIndex = '1001';
        
        document.body.appendChild(notification);
        
        // Удаляем через 3 секунды
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
    
    showContextMenu(e) {
        e.preventDefault();
        e.stopPropagation();
        
        const menu = document.getElementById('contextMenu');
        menu.style.display = 'block';
        menu.style.left = (e.clientX - 10) + 'px';
        menu.style.top = (e.clientY - 10) + 'px';
        
        // Добавляем обработчики для пунктов меню
        menu.querySelectorAll('.menu-item').forEach(item => {
            item.onclick = (e) => {
                e.stopPropagation();
                this.handleMenuAction(item.dataset.action);
                menu.style.display = 'none';
            };
        });
    }
    
    hideContextMenu() {
        const menu = document.getElementById('contextMenu');
        menu.style.display = 'none';
    }
    
    handleMenuAction(action) {
        switch (action) {
            case 'new-tab':
                this.createNewTab();
                break;
            case 'duplicate-tab':
                if (this.currentTab) {
                    this.createNewTab(this.currentTab.url);
                }
                break;
            case 'bookmark':
                this.showNotification('Закладка добавлена');
                break;
            case 'history':
                this.showNotification('История временно недоступна');
                break;
            case 'reload':
                this.reload();
                break;
            case 'inspect':
                this.showNotification('Инспектор не доступен в веб-версии');
                break;
        }
    }
}

// Запуск браузера
window.addEventListener('DOMContentLoaded', () => {
    window.kernel = new KernelBrowser();
});