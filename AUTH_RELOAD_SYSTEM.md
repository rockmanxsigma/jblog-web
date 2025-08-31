# Système de Rechargement Automatique d'Authentification

## Vue d'ensemble

Le système de rechargement automatique d'authentification permet de s'assurer que tous les composants de l'application s'affichent correctement selon le rôle de l'utilisateur connecté. Lorsqu'un utilisateur se connecte ou se déconnecte, les composants sont automatiquement rechargés pour afficher les bonnes permissions.

## Composants impliqués

### 1. AuthReloadService
Service centralisé qui gère le déclenchement des rechargements lors des changements d'authentification.

**Fonctionnalités :**
- Écoute les changements d'état d'authentification
- Écoute les changements d'utilisateur
- Déclenche des événements de rechargement
- Permet un rechargement manuel

### 2. CommentListComponent
Composant principal qui affiche la liste des commentaires.

**Comportement :**
- Se recharge automatiquement lors des changements d'authentification
- Met à jour l'affichage des boutons de signalement et suppression
- Gère les états de chargement

### 3. CommentDeleteComponent
Composant pour la suppression de commentaires.

**Comportement :**
- Vérifie les permissions en temps réel
- Se cache/affiche selon le rôle de l'utilisateur
- Ferme le dialog de confirmation lors de la déconnexion

### 4. CommentReportComponent
Composant pour le signalement de commentaires.

**Comportement :**
- Se met à jour lors des changements d'authentification
- Ferme le formulaire lors de la déconnexion
- Affiche des messages appropriés

## Flux de fonctionnement

### Connexion d'un utilisateur
1. L'utilisateur se connecte via le composant d'authentification
2. `AuthService` met à jour l'état d'authentification
3. `AuthReloadService` détecte le changement et déclenche un rechargement
4. Tous les composants abonnés se rechargent automatiquement
5. Les boutons de suppression apparaissent pour les utilisateurs autorisés

### Déconnexion d'un utilisateur
1. L'utilisateur se déconnecte
2. `AuthService` met à jour l'état d'authentification
3. `AuthReloadService` détecte le changement et déclenche un rechargement
4. Les formulaires ouverts sont fermés automatiquement
5. Les boutons de suppression disparaissent
6. Des messages informatifs sont affichés

### Changement de rôle
1. L'utilisateur change de rôle (via l'admin)
2. `AuthService` met à jour les informations utilisateur
3. `AuthReloadService` détecte le changement et déclenche un rechargement
4. Les permissions sont mises à jour en temps réel

## Utilisation

### Pour les développeurs

Pour ajouter le rechargement automatique à un nouveau composant :

```typescript
import { AuthReloadService } from '../services/auth-reload.service';

export class MonComposant implements OnInit {
  constructor(private authReloadService: AuthReloadService) {}

  ngOnInit(): void {
    // S'abonner au service de rechargement
    this.authReloadService.reloadTrigger$.subscribe(() => {
      // Recharger les données ou mettre à jour l'affichage
      this.loadData();
    });
  }
}
```

### Pour les composants d'authentification

Les composants d'authentification n'ont pas besoin de modifications spéciales. Le système fonctionne automatiquement grâce aux observables d'`AuthService`.

## Avantages

1. **Cohérence** : Tous les composants s'affichent correctement selon le rôle
2. **Automatique** : Pas besoin de gestion manuelle des rechargements
3. **Performance** : Rechargement ciblé uniquement quand nécessaire
4. **UX** : Expérience utilisateur fluide sans rechargement de page
5. **Maintenabilité** : Code centralisé et réutilisable

## Dépannage

### Le rechargement ne fonctionne pas
1. Vérifier que le composant s'abonne à `AuthReloadService.reloadTrigger$`
2. Vérifier que `AuthReloadService` est injecté dans le constructeur
3. Vérifier les logs de la console pour les messages de rechargement

### Les permissions ne se mettent pas à jour
1. Vérifier que `AuthService.isAuthenticated()` retourne la bonne valeur
2. Vérifier que `AuthService.getCurrentUser()` retourne les bonnes informations
3. Vérifier que les rôles sont correctement définis dans le backend

### Performance
Le système est optimisé pour éviter les rechargements inutiles. Les composants ne se rechargent que lors de véritables changements d'authentification.

