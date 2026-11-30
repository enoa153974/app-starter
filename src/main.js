import './assets/scss/style.scss';
import { initAppSidebar } from './assets/js/ui/app-sidebar.js';

document.querySelectorAll('[data-app-shell]').forEach(initAppSidebar);
