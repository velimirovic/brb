import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));

// Fiksna veličina: blokira zum koji viewport i CSS ne pokrivaju
const block = (e: Event) => e.preventDefault();
document.addEventListener('gesturestart', block); // iOS Safari
document.addEventListener('wheel', e => { if (e.ctrlKey) block(e); }, { passive: false });
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && ['+', '-', '=', '0'].includes(e.key)) block(e);
});
