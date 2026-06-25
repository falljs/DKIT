import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { LayoutComponent } from './components/layout/layout.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { HeaderComponent } from './components/header/header.component';
import { FooterComponent } from './components/footer/footer.component';
import { MenuComponent } from './components/menu/menu.component';
import { DossierComponent } from './components/dossiers/dossier/dossier.component';
import { VenteComponent } from './components/ventes/vente/vente.component';
import { TicketComponent } from './components/ticket/ticket.component';
import { DevisComponent } from './components/Devis/devi/devis.component';
import { ProduitComponent } from './components/produit/produit.component';
import { ClientComponent } from './components/clients/client/client.component';
import { UtilisateurComponent } from './components/utilisateurs/utilisateur/utilisateur.component';
import { DetailComponent } from './components/dossiers/detail/detail.component';
import { ToastrModule } from 'ngx-toastr';
import { DetailClientComponent } from './components/clients/detail-client/detail-client.component';
import { DetailUtilsateurComponent } from './components/utilisateurs/detail-utilsateur/detail-utilsateur.component';
import { AngularSplitModule } from 'angular-split';
import { EditCommandeComponent } from './components/ventes/edit-commande/edit-commande.component';
import { DetailCommandeComponent } from './components/ventes/detail-commande/detail-commande.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { NgxPaginationModule } from 'ngx-pagination';
import { ParametreComponent } from './components/parametre/parametre.component';
import { CaisseComponent } from './components/caisse/caisse.component';
import { DevisEditComponent } from './components/Devis/devis-edit/devis-edit.component';
import { CompteComponent } from './components/compte/compte.component';
import { FraisComponent } from './components/frais/frais.component';
import { RapportComponent } from './components/rapport/rapport.component';
import { PrintTicketComponent } from './components/printTicket/printTicket.component';
import { DevisDetailComponent } from './components/Devis/devis-detail/devis-detail.component';
import { RolePermissionComponent } from './components/role-permissions/role-permission/role-permission.component';
import { EditRolePermissionComponent } from './components/role-permissions/edit-role-permission/edit-role-permission.component';
import { AddRolePermissionComponent } from './components/role-permissions/add-role-permission/add-role-permission.component';
import { CorbeilleComponent } from './components/corbeille/corbeille.component';
import { MenuDashboardComponent } from './components/segments/menu-dashboard/menu-dashboard.component';
import { MenuUtilisateurComponent } from './components/segments/menu-utilisateur/menu-utilisateur.component';
import { NgChartsModule } from 'ng2-charts';



@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    RegisterComponent,
    LayoutComponent,
    DashboardComponent,
    HeaderComponent,
    FooterComponent,
    MenuComponent,
    DossierComponent,
    VenteComponent,
    TicketComponent,
    DevisComponent,
    ProduitComponent,
    ClientComponent,
    UtilisateurComponent,
    DetailComponent,
    DetailClientComponent,
    DetailUtilsateurComponent,
    EditCommandeComponent,
    DetailCommandeComponent,
    ParametreComponent,
    CaisseComponent,
    DevisDetailComponent,
    DevisEditComponent,
    PrintTicketComponent,
    CompteComponent,
    FraisComponent,
    RapportComponent,
    RolePermissionComponent,
    EditRolePermissionComponent,
    AddRolePermissionComponent,
    CorbeilleComponent,
    MenuDashboardComponent,
    MenuUtilisateurComponent,
  ],
  imports: [
    CommonModule,
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    HttpClientModule,
    AngularSplitModule,
    BrowserAnimationsModule,
    NgxPaginationModule,
    NgChartsModule,
    ToastrModule.forRoot(), // ToastrModule added
    //PdfViewerModule
  ],
  providers: [
    DatePipe
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
