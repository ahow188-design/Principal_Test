import {defineConfig} from '@playwright/test';
const raw=process.env.BASE_PATH??'/';
const base='/'+raw.split('/').filter(Boolean).join('/')+(raw.split('/').filter(Boolean).length?'/':'');
export default defineConfig({testDir:'./e2e',fullyParallel:false,workers:1,use:{baseURL:'http://127.0.0.1:4173'+base,viewport:{width:390,height:844},serviceWorkers:'allow',trace:'retain-on-failure'},webServer:{command:'npm run preview -- --port 4173',url:'http://127.0.0.1:4173'+base,reuseExistingServer:!process.env.CI},projects:[{name:'chromium',use:{browserName:'chromium'}}]});
