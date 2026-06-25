import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { CommandeService } from 'src/app/services/commande.service';
import { DevisService } from 'src/app/services/devis.service';
import { DossierService } from 'src/app/services/dossier.service';
import { LigneReglementService } from 'src/app/services/ligne-reglement.service';
import { LocalStorageService } from 'src/app/services/local-storage.service';
import { UserService } from 'src/app/services/user.service';
declare var $: any;

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {

  formUpdate!: FormGroup;
  dossier!: any;
  client!: any;
  msgError!: any;

  listComm!: any[];
  listDevis!: any[];

  nbrComm: number = 0;
  totalVente: number = 0;
  totalPayer: number = 0;
  totalRestant: number = 0;

  nbrDevis: number = 0;
  totalDevis: number = 0;

  // Réglement
  formReglement!: FormGroup;

  id_ligneReg!: number;
  verser!: number;
  monnaie: number = 0;
  disableBtn: boolean = false;

  firstRoleName: string | null = null; // Contiendra le premier nom de rôle

  constructor(public dossierService: DossierService, public userService: UserService,
    public router: Router, public localStorageService: LocalStorageService,
    public toastrService: ToastrService, public commandeService: CommandeService,
    public fb: FormBuilder, public reglementService: LigneReglementService,
    public devisService: DevisService) { }
  get fUpdate() { return this.formUpdate.controls }

  ngOnInit() {
    this.getDossier();
    this.refreshRoleAndPermissonsUser();
    // Vérifier si les rôles existent dans l'utilisateur
    if (this.userService.user.roles && this.userService.user.roles.length > 0) {
      // Extraire le nom du premier rôle
      this.firstRoleName = this.userService.user.roles[0].name;
    }
  }

  refreshRoleAndPermissonsUser(): void {
    this.userService.refreshRoleAndPermissonsUser(this.userService.user.id).subscribe(data => {
      let resp: any = data;
      this.userService.user.permissions = resp.user.permissions;
      this.userService.setRoles(resp.user.roles);
    });
  }

  getDossier() {
    if (localStorage.getItem('dossier') != null) {
      this.dossier = JSON.parse(localStorage.getItem('dossier')!);
      this.dossierService.getDossier(this.dossier.id).subscribe(
        data => {
          let response: any = data;
          this.listComm = response.cmd;
          this.listDevis = response.devis;
          this.client = response.client;
          this.nbrComm = this.listComm?.length;
          this.nbrDevis = this.listDevis?.length;
          this.totalVente = response.cmd_mt;
          this.totalDevis = response.devis_mt;
          this.totalPayer = response.cmd_verse;
          this.totalRestant = response.cmd_reste;
        });
    }
  }

  editCommande(commande: any) {
    this.commandeService.edit(commande);
  }

  editDevis(devis: any) {
    this.devisService.edit(devis);
  }

  detailCommande(commande: any) {
    this.commandeService.detail(commande);
  }

  detailDevis(devis: any) {
    this.devisService.detail(devis);
  }

  routeDossier() {
    this.localStorageService.rootDossier();
    this.router.navigate(['/dossier']);
  }


  InfoFormReglement() {
    this.formReglement = this.fb.group({
      client: this.client.code,
      net: this.totalVente,
      verser: this.verser,
      restant: this.totalVente - this.totalPayer,
      auteur: this.userService.name,
    });
  }

  onSubmitReglement() {
    this.disableBtn = true;
    this.InfoFormReglement();
    this.reglementService.setCreatedClientReglement(this.formReglement.value).subscribe({
      next: data => {
        let response: any = data;
        this.toastrService.success('versement de ' + response.ligneReglement.avance + ' F CFA');
        this.verser = 0;
        this.disableBtn = false;
        this.getDossier();
      },
      error: err => {
        console.log(err.error.message);
      }
    });
  }

  onVerser() {
    if (this.verser < (this.totalVente - this.totalPayer)) {
      this.monnaie = 0;
    } else {
      this.monnaie = this.verser - (this.totalVente - this.totalPayer);
    }
  }

}
