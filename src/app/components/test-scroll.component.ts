import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-test-scroll',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-gradient-to-b from-blue-50 to-purple-50 p-8">
      <div class="max-w-4xl mx-auto space-y-8">
        <!-- Section de test -->
        <div class="bg-white rounded-lg shadow-lg p-8">
          <h2 class="text-3xl font-bold text-gray-900 mb-4">Test de l'animation du header</h2>
          <p class="text-gray-600 mb-4">
            Faites défiler cette page pour tester l'animation de slide-up/slide-down du header.
            Le header devrait se masquer lors du scroll vers le bas et réapparaître lors du scroll vers le haut.
          </p>
          <div class="bg-blue-100 p-4 rounded-lg">
            <p class="text-blue-800 font-medium">💡 Conseil : Utilisez la molette de votre souris ou les touches fléchées pour tester</p>
          </div>
        </div>

        <!-- Contenu de test pour déclencher le scroll -->
        <div *ngFor="let i of [1,2,3,4,5,6,7,8,9,10]" class="bg-white rounded-lg shadow-lg p-8">
          <h3 class="text-2xl font-bold text-gray-900 mb-4">Section de test {{ i }}</h3>
          <p class="text-gray-600 mb-4">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. 
            Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
          </p>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="bg-gray-100 p-4 rounded-lg">
              <h4 class="font-semibold text-gray-800 mb-2">Sous-section A</h4>
              <p class="text-gray-600 text-sm">Contenu de test pour remplir l'espace et permettre le scroll.</p>
            </div>
            <div class="bg-gray-100 p-4 rounded-lg">
              <h4 class="font-semibold text-gray-800 mb-2">Sous-section B</h4>
              <p class="text-gray-600 text-sm">Plus de contenu pour tester l'animation du header.</p>
            </div>
          </div>
        </div>

        <!-- Indicateur de scroll -->
        <div class="fixed bottom-8 right-8 bg-blue-600 text-white p-4 rounded-full shadow-lg">
          <div class="text-center">
            <div class="text-2xl">📱</div>
            <div class="text-xs">Test Header</div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class TestScrollComponent {}
