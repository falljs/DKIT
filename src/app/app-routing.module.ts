import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { LayoutComponent } from './components/layout/layout.component';
import { LoginComponent } from './components/login/login.component';
import { AuthService } from './services/auth.service';
import { GuestService } from './services/guest.service';
import { DossierComponent } from './components/dossiers/dossier/dossier.component';
import { VenteComponent } from './components/ventes/vente/vente.component';
import { TicketComponent } from './components/ticket/ticket.component';
import { DevisComponent } from './components/Devis/devi/devis.component';
import { ProduitComponent } from './components/produit/produit.component';
import { ClientComponent } from './components/clients/client/client.component';
import { UtilisateurComponent } from './components/utilisateurs/utilisateur/utilisateur.component';
import { DetailComponent } from './components/dossiers/detail/detail.component';
import { DetailClientComponent } from './components/clients/detail-client/detail-client.component';
import { DetailUtilsateurComponent } from './components/utilisateurs/detail-utilsateur/detail-utilsateur.component';
import { EditCommandeComponent } from './components/ventes/edit-commande/edit-commande.component';
import { DetailCommandeComponent } from './components/ventes/detail-commande/detail-commande.component';
import { ParametreComponent } from './components/parametre/parametre.component';
import { CaisseComponent } from './components/caisse/caisse.component';
import { DevisDetailComponent } from './components/Devis/devis-detail/devis-detail.component';
import { DevisEditComponent } from './components/Devis/devis-edit/devis-edit.component';
import { CompteComponent } from './components/compte/compte.component';
import { FraisComponent } from './components/frais/frais.component';
import { RapportComponent } from './components/rapport/rapport.component';
import { PrintTicketComponent } from './components/printTicket/printTicket.component';
import { PermissionGuard } from './services/permissionGuard.service';
import { AddRolePermissionComponent } from './components/role-permissions/add-role-permission/add-role-permission.component';
import { EditRolePermissionComponent } from './components/role-permissions/edit-role-permission/edit-role-permission.component';
import { RolePermissionComponent } from './components/role-permissions/role-permission/role-permission.component';
import { CorbeilleComponent } from './components/corbeille/corbeille.component';

const appRroutes: Routes = [
  {
    path: '', component: LayoutComponent, canActivate: [AuthService], children: [
      { path: '', redirectTo: 'vente', pathMatch: 'full' },
      { path: 'accueil', component: DashboardComponent },
      { path: 'parametre', component: ParametreComponent, canActivate: [PermissionGuard], data: { permission: ' avoir accès Paramètre' } },
      { path: 'corbeille', component: CorbeilleComponent, canActivate: [PermissionGuard], data: { permission: ' avoir accès Corbeille' } },
      { path: 'dossier', component: DossierComponent, canActivate: [PermissionGuard], data: { permission: ' avoir accès Dossier' } },
      { path: 'dossier-detail', component: DetailComponent },
      { path: 'vente', component: VenteComponent, canActivate: [PermissionGuard], data: { permission: ' créer facture et devis Vente' } },
      { path: 'commande-edit', component: EditCommandeComponent },
      { path: 'commande-detail', component: DetailCommandeComponent },
      { path: 'caisse', component: CaisseComponent, canActivate: [PermissionGuard], data: { permission: ' avoir accès Caisse' } },
      { path: 'ticket', component: TicketComponent, canActivate: [PermissionGuard], data: { permission: ' voir facture Vente' } },
      { path: 'devis', component: DevisComponent, canActivate: [PermissionGuard], data: { permission: ' voir devis Vente' } },
      { path: 'devis-detail', component: DevisDetailComponent },
      { path: 'devis-edit', component: DevisEditComponent },
      { path: 'compte', component: CompteComponent, canActivate: [PermissionGuard], data: { permission: ' avoir accès Compte' } },
      { path: 'frais', component: FraisComponent, canActivate: [PermissionGuard], data: { permission: ' voir frais Tableau de bord' } },
      { path: 'rapport', component: RapportComponent, canActivate: [PermissionGuard], data: { permission: ' voir rapport Tableau de bord' } },
      { path: 'produit', component: ProduitComponent, canActivate: [PermissionGuard], data: { permission: ' voir produit Stock' } },
      { path: 'client', component: ClientComponent, canActivate: [PermissionGuard], data: { permission: ' voir client CRM' } },
      { path: 'client-detail', component: DetailClientComponent },
      { path: 'utilisateur', component: UtilisateurComponent, canActivate: [PermissionGuard], data: { permission: ' avoir accès Utilisateur' } },
      { path: 'utilisateur-detail', component: DetailUtilsateurComponent },
      { path: 'add-role-permission', component: AddRolePermissionComponent, canActivate: [PermissionGuard], data: { permission: ' créer rôle et permissions Utilisateur' } },
      { path: 'edit-role-permission', component: EditRolePermissionComponent },
      { path: 'role-permission', component: RolePermissionComponent, canActivate: [PermissionGuard], data: { permission: ' avoir accès rôle et permissions Utilisateur' } },

    ]
  },
  { path: 'login', component: LoginComponent, canActivate: [GuestService] },
  { path: 'print-ticket', component: PrintTicketComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(appRroutes, { useHash: true })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
