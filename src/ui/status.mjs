import { defineManagedComponent } from '@ccslabs/xtend/components/native-managed.js';

class KitchenStatus extends HTMLElement {
  #message = '';
  #update = () => {
    this.textContent = [
      navigator.onLine ? '' : 'Offline · Änderungen bleiben auf diesem Gerät',
      this.#message
    ]
      .filter(Boolean)
      .join(' · ');
    this.hidden = !this.textContent;
  };
  connectedCallback() {
    window.addEventListener('online', this.#update);
    window.addEventListener('offline', this.#update);
    this.#update();
  }
  disconnectedCallback() {
    window.removeEventListener('online', this.#update);
    window.removeEventListener('offline', this.#update);
  }
  announce(message) {
    this.#message = message;
    this.#update();
  }
}
defineManagedComponent('x-rezapp-status', KitchenStatus);
