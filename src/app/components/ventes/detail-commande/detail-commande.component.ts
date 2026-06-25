import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CommandeService } from 'src/app/services/commande.service';
import { LigneCommandeService } from 'src/app/services/ligne-commande.service';
import { UserService } from 'src/app/services/user.service';
import { LigneCommande } from 'src/app/models/ligne-commande';
import { FormBuilder, FormGroup } from '@angular/forms';
import { LigneReglementService } from 'src/app/services/ligne-reglement.service';
import * as pdfMake from "pdfmake/build/pdfmake";
import * as pdfFonts from "pdfmake/build/vfs_fonts";
import { ToastrService } from 'ngx-toastr';
import { ParametreService } from 'src/app/services/parametre.service';
import { ClientService } from 'src/app/services/client.service';
(pdfMake as any).vfs = pdfFonts.pdfMake.vfs;
declare var bootstrap: any;
@Component({
  selector: 'app-detail-commande',
  templateUrl: './detail-commande.component.html',
  styleUrls: ['./detail-commande.component.scss']
})
export class DetailCommandeComponent implements OnInit {

  @ViewChild('modalLivrable') modalLivrable: ElementRef | undefined;

  //keyboard buttons
  keyEnter: any = 13;

  @HostListener('window:keyup', ['$event'])
  keyEvent(event: KeyboardEvent) {
    if (event.keyCode === this.keyEnter) {
      if (this.verser == 0) {

      } else {
        this.keyEnter = null;
        this.onSubmitReglement();
      }
    }
  }

  // Disabled btn
  disableBtn: boolean = false;

  // Réglement
  formReglement!: FormGroup;
  verser!: number;
  monnaie: number = 0;
  wave: number = 0;

  // Id Ligne Rglement
  id_ligneReglement!: number;

  // Remboursement
  formRemboursement!: FormGroup;
  mt_remboursement: number = 0;
  motif!: any;

  // Reduction
  formReduction!: FormGroup;
  reduce!: number;

  // Id Ligne Commande
  id_ligneCommande!: number;
  id_Commande!: number;

  // Var Form Commande
  id!: number;
  numero!: number;
  date_comm!: string;
  heure_comm!: string;
  valid!: boolean;
  etat!: boolean;
  totht!: number;
  reduction!: number;
  restant!: number;
  versement: any;
  net!: number;
  tottva!: number;
  auteur!: number;
  id_client: any;
  nom_client: any;
  code_client: any;
  numero_client: any;
  email_client: any;
  totttc!: number;

  editeLigne!: boolean;
  livrables: any;
  commande: any;
  client: any;

  page: number = 1;
  nbrComm: number = 0;
  defaultItem: number = 4;
  nbrPage: number = 0;
  listCommClt!: any[];

  selectedListe: string = '';
  isOptionChanged: boolean = false;

  remarque: string = 'Pas de remarque';
  totalQtyRest: number = 0;

  ligneDelete: any;

  updateInfo = {
    phone: '',
    id: 0
  }

  firstRoleName: string | null = null; // Contiendra le premier nom de rôle

  constructor(public router: Router, public fb: FormBuilder, public reglementService: LigneReglementService,
    public ligneCommandeService: LigneCommandeService, public commandeService: CommandeService,
    public userService: UserService, public ligneRegelementService: LigneReglementService,
    public toastrService: ToastrService, public parametreService: ParametreService,
    public clientService: ClientService) { }

  get fReglement() { return this.formReglement.controls }
  get fReduction() { return this.formReduction.controls }
  get fRemboursement() { return this.formRemboursement.controls }

  ngOnInit() {
    this.selectedListe = "listProduits";
    if (localStorage.getItem('commande') != null) {
      this.commande = JSON.parse(localStorage.getItem('commande')!);
      this.livrables = JSON.parse(localStorage.getItem('listLivrables')!);
      this.ligneCommandeService.listLigneCommande = JSON.parse(localStorage.getItem('listLigneCommandeDetail')!);
      this.totalQtyRest = this.ligneCommandeService.listLigneCommande.reduce((sum: number, ligne: any) => sum + ligne.total_livrable, 0);
      this.ligneRegelementService.listLigneReglement = JSON.parse(localStorage.getItem('listReglementDetail')!);
      this.client = JSON.parse(localStorage.getItem('client')!);
      this.id = this.commande.id;
      this.numero = this.commande.numero;
      this.date_comm = this.commande.date_comm;
      this.heure_comm = this.commande.heure_comm;
      this.valid = this.commande.valid;
      this.etat = this.commande.etat;
      this.totht = this.commande.totht;
      this.reduction = this.commande.reduction;
      this.restant = this.commande.restant;
      this.versement = this.commande.versement;
      this.net = this.commande.net;
      this.tottva = this.commande.tottva;
      this.auteur = this.userService.name;
      this.id_client = this.client.id;
      this.totttc = this.commande.totttc;
      this.getSetting();
      this.getCommClient();
      this.refreshRoleAndPermissonsUser();
      // Vérifier si les rôles existent dans l'utilisateur
      if (this.userService.user.roles && this.userService.user.roles.length > 0) {
        // Extraire le nom du premier rôle
        this.firstRoleName = this.userService.user.roles[0].name;
      }
    }
  }

  refreshRoleAndPermissonsUser(): void {
    this.userService.refreshRoleAndPermissonsUser(this.userService.user.id).subscribe(data => {
      let resp: any = data;
      this.userService.user.permissions = resp.user.permissions;
      this.userService.setRoles(resp.user.roles);
    });
  }

  getCommClient() {
    this.clientService.getCommClient(this.client.code).subscribe(
      response => {
        this.listCommClt = response;
        this.nbrComm = this.listCommClt.length;
        this.nbrPage = Math.ceil(this.nbrComm / this.defaultItem);
      });
  }

  modalDeleteLigneReglement(id: number) {
    this.id_ligneReglement = id;
  }

  deleteLigneReglement() {
    this.reglementService.delete(this.id_ligneReglement).subscribe((data) => {
      let response: any = data;

      localStorage.removeItem('commande')
      localStorage.removeItem('listLigneCommandeDetail')
      localStorage.removeItem('listReglementDetail')
      localStorage.setItem('commande', JSON.stringify(response.commande));
      localStorage.setItem('listLigneCommandeDetail', JSON.stringify(response.ligneCommandes));
      localStorage.setItem('listReglementDetail', JSON.stringify(response.ligneReglements));
      this.toastrService.warning('Ligne supprimée !');
      this.commande = JSON.parse(localStorage.getItem('commande')!);
      this.ligneCommandeService.listLigneCommande = JSON.parse(localStorage.getItem('listLigneCommandeDetail')!);
      this.ligneRegelementService.listLigneReglement = JSON.parse(localStorage.getItem('listReglementDetail')!);
      this.client = JSON.parse(localStorage.getItem('client')!);
      this.id = this.commande.id;
      this.date_comm = this.commande.date_comm;
      this.heure_comm = this.commande.heure_comm;
      this.valid = this.commande.valid;
      this.etat = this.commande.etat;
      this.totht = this.commande.totht;
      this.reduction = this.commande.reduction;
      this.restant = this.commande.restant;
      this.versement = this.commande.versement;
      this.net = this.commande.net;
      this.tottva = this.commande.tottva;
      this.auteur = this.userService.name;

      this.totttc = this.commande.totttc;

    });
  }

  modalDeleteLigneCommande(id: number) {
    this.id_ligneCommande = id;
  }

  openModalDeleteCommande(id: number) {
    this.id_Commande = id;
  }

  openModalCancelCommande(id: number) {
    this.id_Commande = id;
  }

  updateLigne(ligne: any) {

    // Calculer la quantité restante possible (qtyInit - total_qty)
    let qtyRestante = ligne.qty - ligne.total_livrer;

    // Vérifier si la quantité livrée est supérieure à la quantité restante possible
    if (ligne.total_livrable > qtyRestante) {
      this.toastrService.warning('La quantité livrée ne peut pas être supérieure à la quantité restante !');

      // Réinitialiser la quantité livrée à la quantité restante possible
      ligne.total_livrable = qtyRestante;

      // Mettre à jour les autres valeurs liées à la quantité
      ligne.totht = ligne.prix * ligne.total_livrable;
    } else {
      // Sinon, simplement calculer le total
      ligne.totht = ligne.prix * ligne.total_livrable;
    }

    // Réinitialiser qtyInit à qty (si nécessaire, selon votre logique)
    ligne.qtyInit = ligne.qty;
  }



  saveLivrable() {
    var id_cmd = this.commande.id;
    const dataToSubmit = this.ligneCommandeService.listLigneLivrable.map((ligne: any) => ({
      id: ligne.id,
      codeProduit: ligne.codeProduit,
      produit: ligne.produit,
      prix: ligne.prix,
      qty: ligne.total_livrable,
      totht: ligne.totht,
    }));
    this.ligneCommandeService.saveLigneLivrable(dataToSubmit, id_cmd, this.remarque).subscribe((data) => {
      let response: any = data;
      this.toastrService.success('Liste livrable crée !');
      this.closeModal();
      localStorage.removeItem('commande');
      localStorage.removeItem('listLigneCommandeDetail');
      localStorage.removeItem('listLivrables');
      localStorage.setItem('commande', JSON.stringify(response.commande));
      localStorage.setItem('listLigneCommandeDetail', JSON.stringify(response.ligneCommandes));
      localStorage.setItem('listLivrables', JSON.stringify(response.listLivrables));
      this.commande = JSON.parse(localStorage.getItem('commande')!);
      this.livrables = JSON.parse(localStorage.getItem('listLivrables')!);
      this.ligneCommandeService.listLigneCommande = JSON.parse(localStorage.getItem('listLigneCommandeDetail')!);
      this.totalQtyRest = this.ligneCommandeService.listLigneCommande.reduce((sum: number, ligne: any) => sum + ligne.total_livrable, 0);
    });
  }

  onSelectionChange(): void { }

  openModal() {
    this.ligneCommandeService.listLigneLivrable = [];
    for (var i = 0; i < this.ligneCommandeService.listLigneCommande.length; i++) {
      let ligneCommande: any = this.ligneCommandeService.listLigneCommande[i];
      if (ligneCommande.total_livrer >= ligneCommande.qty) {

      } else {
        this.ligneCommandeService.listLigneLivrable.push(ligneCommande);
      }
    }
    const openModal = document.getElementById('modalLivrable') as HTMLElement;
    const modalInstance = bootstrap.Modal.getInstance(openModal) || new bootstrap.Modal(openModal);
    modalInstance.show();
  }

  closeModal() {
    if (this.modalLivrable) {
      const modalInstance = bootstrap.Modal.getInstance(this.modalLivrable.nativeElement);
      if (modalInstance) {
        modalInstance.hide();
      }
    }
  }

  deleteLigneCommande(index: number) {
    console.log(index);
    if (index >= 0 && index < this.ligneCommandeService.listLigneLivrable.length) {
      // Supprime l'élément à l'index donné
      this.ligneCommandeService.listLigneLivrable.splice(index, 1);
      console.log(this.ligneCommandeService.listLigneLivrable);
    }
  }

  deleteCommande() {
    this.commandeService.delete(this.id_Commande).subscribe((data) => {
      localStorage.removeItem('client');
      localStorage.removeItem('commande');
      localStorage.removeItem('utilisateur');
      localStorage.removeItem('listLivrables');
      localStorage.removeItem('listReglementDetail');
      localStorage.removeItem('listLigneCommandeDetail');
      this.toastrService.warning('Commande supprimée !');
      this.router.navigate(['/ticket']);
    });
  }

  deleteLivrables(ligne: any) {
    this.ligneDelete = ligne;
  }

  confirmDeleteLivrables() {
    this.ligneCommandeService.deleteLivrable(this.ligneDelete).subscribe((data) => {
      this.detail(this.commande);
    });
  }

  cancelCommande() {
    this.commandeService.cancel(this.id_Commande).subscribe((data) => {
      localStorage.removeItem('client');
      localStorage.removeItem('commande');
      localStorage.removeItem('utilisateur');
      localStorage.removeItem('listLivrables');
      localStorage.removeItem('listReglementDetail');
      localStorage.removeItem('listLigneCommandeDetail');
      this.toastrService.warning('Commande annulée !');
      this.router.navigate(['/ticket']);
    });
  }

  alert() {
    this.reduce = 0;
    this.toastrService.error('La reduction ne doit pas être superieure au TTC');
  }


  onVerser() {
    if (this.verser < this.commande.net) { this.monnaie = 0; };
    if (this.verser > this.commande.restant) {
      this.monnaie = this.verser - this.commande.restant
    }
  }

  InfoFormReglement() {
    this.formReglement = this.fb.group({
      commande: this.commande.id,
      verser: this.verser,
      wave: Math.max(this.wave - this.monnaie, 0), // Évite les valeurs négatives
      auteur: this.userService.name,
    });
  }

  InfoRemboursement() {
    this.formRemboursement = this.fb.group({
      commande: this.commande.id,
      mt_remboursement: this.mt_remboursement,
      motif: this.motif,
      auteur: this.userService.name,
    });
  }

  onSubmitRemboursement() {
    this.disableBtn = true;
    this.InfoRemboursement();
    this.reglementService.remboursement(this.formRemboursement.value).subscribe({
      next: data => {
        let response: any = data;
        localStorage.removeItem('commande');
        localStorage.removeItem('listLigneCommandeDetail');
        localStorage.removeItem('listReglementDetail');
        localStorage.setItem('commande', JSON.stringify(response.commande));
        localStorage.setItem('listLigneCommandeDetail', JSON.stringify(response.ligneCommandes));
        localStorage.setItem('listReglementDetail', JSON.stringify(response.ligneReglements));
        this.toastrService.success(this.mt_remboursement + ' F CFA rembourser !');
        this.commande = JSON.parse(localStorage.getItem('commande')!);
        this.ligneCommandeService.listLigneCommande = JSON.parse(localStorage.getItem('listLigneCommandeDetail')!);
        this.ligneRegelementService.listLigneReglement = JSON.parse(localStorage.getItem('listReglementDetail')!);
        this.client = JSON.parse(localStorage.getItem('client')!);

        this.id = this.commande.id;
        this.date_comm = this.commande.date_comm;
        this.heure_comm = this.commande.heure_comm;
        this.valid = this.commande.valid;
        this.etat = this.commande.etat;
        this.totht = this.commande.totht;
        this.reduction = this.commande.reduction;
        this.restant = this.commande.restant;
        this.versement = this.commande.versement;
        this.net = this.commande.net;
        this.tottva = this.commande.tottva;
        this.auteur = this.userService.name;
        this.id_client = this.client.id;
        this.totttc = this.commande.totttc;
        this.verser = 0;
        this.disableBtn = false;
      },
      error: err => {
        console.log(err.error.message);
      }
    });
  }

  onSubmitReglement() {
    this.disableBtn = true;
    this.InfoFormReglement();
    this.reglementService.create(this.formReglement.value).subscribe({
      next: data => {
        let response: any = data;
        localStorage.removeItem('commande');
        localStorage.removeItem('listLigneCommandeDetail');
        localStorage.removeItem('listReglementDetail');
        localStorage.setItem('commande', JSON.stringify(response.commande));
        localStorage.setItem('listLigneCommandeDetail', JSON.stringify(response.ligneCommandes));
        localStorage.setItem('listReglementDetail', JSON.stringify(response.ligneReglements));
        this.toastrService.success(this.verser + ' F CFA versé !');
        this.commande = JSON.parse(localStorage.getItem('commande')!);
        this.ligneCommandeService.listLigneCommande = JSON.parse(localStorage.getItem('listLigneCommandeDetail')!);
        this.ligneRegelementService.listLigneReglement = JSON.parse(localStorage.getItem('listReglementDetail')!);
        this.client = JSON.parse(localStorage.getItem('client')!);

        this.id = this.commande.id;
        this.date_comm = this.commande.date_comm;
        this.heure_comm = this.commande.heure_comm;
        this.valid = this.commande.valid;
        this.etat = this.commande.etat;
        this.totht = this.commande.totht;
        this.reduction = this.commande.reduction;
        this.restant = this.commande.restant;
        this.versement = this.commande.versement;
        this.net = this.commande.net;
        this.tottva = this.commande.tottva;
        this.auteur = this.userService.name;
        this.id_client = this.client.id;
        this.totttc = this.commande.totttc;
        this.verser = 0;
        this.wave = 0;
        this.disableBtn = false;
      },
      error: err => {
        console.log(err.error.message);
      }
    });
  }

  InfoFormReduction() {
    this.formReduction = this.fb.group({
      commande: this.commande.id,
      reduction: this.reduce,
      auteur: this.userService.name,
    });
  }

  onSubmitReduction() {
    this.disableBtn = true;
    this.InfoFormReduction();
    this.commandeService.reduction(this.formReduction.value).subscribe({
      next: data => {
        let response: any = data;
        localStorage.removeItem('commande');
        localStorage.removeItem('listLigneCommandeDetail');
        localStorage.removeItem('listReglementDetail');
        localStorage.setItem('commande', JSON.stringify(response.commande));
        localStorage.setItem('listLigneCommandeDetail', JSON.stringify(response.ligneCommandes));
        localStorage.setItem('listReglementDetail', JSON.stringify(response.ligneReglements));
        this.toastrService.success('Réduction de ' + this.reduce + ' F CFA effectué !');
        this.commande = JSON.parse(localStorage.getItem('commande')!);
        this.ligneCommandeService.listLigneCommande = JSON.parse(localStorage.getItem('listLigneCommandeDetail')!);
        this.ligneRegelementService.listLigneReglement = JSON.parse(localStorage.getItem('listReglementDetail')!);
        this.client = JSON.parse(localStorage.getItem('client')!);

        this.id = this.commande.id;
        this.date_comm = this.commande.date_comm;
        this.heure_comm = this.commande.heure_comm;
        this.valid = this.commande.valid;
        this.etat = this.commande.etat;
        this.totht = this.commande.totht;
        this.reduction = this.commande.reduction;
        this.restant = this.commande.restant;
        this.versement = this.commande.versement;
        this.net = this.commande.net;
        this.tottva = this.commande.tottva;
        this.auteur = this.userService.name;
        this.id_client = this.client.id;
        this.totttc = this.commande.totttc;
        this.reduce = 0;
        this.disableBtn = false;
      },
      error: err => {
        console.log(err.error.message);
      }
    });
  }

  getSetting() {
    this.parametreService.getSetting().subscribe((data) => {
      localStorage.setItem('setting', JSON.stringify(data));
    });
  }

  editCommande(commande: any) {
    this.commandeService.edit(commande);
  }

  detail(commande: any) {
    this.commandeService.getCommande(commande.id).subscribe((data) => {
      let response: any = data;
      this.commandeService.commande = response.commande;
      localStorage.removeItem('commande');;
      localStorage.removeItem('listLigneCommandeDetail');
      localStorage.removeItem('listReglementDetail');
      localStorage.removeItem('listLivrables');
      localStorage.setItem('commande', JSON.stringify(this.commandeService.commande));
      localStorage.setItem('listLigneCommandeDetail', JSON.stringify(response.ligneCommandes));
      localStorage.setItem('listReglementDetail', JSON.stringify(response.ligneReglements));
      localStorage.setItem('listLivrables', JSON.stringify(response.listLivrables));
      this.commande = JSON.parse(localStorage.getItem('commande')!);
      this.livrables = JSON.parse(localStorage.getItem('listLivrables')!);
      this.ligneCommandeService.listLigneCommande = JSON.parse(localStorage.getItem('listLigneCommandeDetail')!);
      this.ligneRegelementService.listLigneReglement = JSON.parse(localStorage.getItem('listReglementDetail')!);
      this.totalQtyRest = this.ligneCommandeService.listLigneCommande.reduce((sum: number, ligne: any) => sum + ligne.total_livrable, 0);
      this.id = this.commande.id;
      this.date_comm = this.commande.date_comm;
      this.heure_comm = this.commande.heure_comm;
      this.valid = this.commande.valid;
      this.etat = this.commande.etat;
      this.totht = this.commande.totht;
      this.reduction = this.commande.reduction;
      this.restant = this.commande.restant;
      this.versement = this.commande.versement;
      this.net = this.commande.net;
      this.tottva = this.commande.tottva;
      this.auteur = this.userService.name;
      this.id_client = this.client.id;
      this.totttc = this.commande.totttc;
    });
  }

  getBase64ImageFromURL(url: any) {
    return new Promise((resolve, reject) => {
      var img = new Image();
      img.setAttribute("crossOrigin", "anonymous");

      img.onload = () => {
        var canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;

        var ctx: any = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);

        var dataURL = canvas.toDataURL("image/png");

        resolve(dataURL);
      };

      img.onerror = error => {
        reject(error);
      };

      img.src = url;
    });
  }

  printBonCmd(commande: any) {
    this.commandeService.onPrint().subscribe((data) => {
      //let response: any = data;
      window.open('https://www.dki-t.com/server/public/print/bon/commande/numero/' + commande.numero, "_blank");
    });
  }

  printFacture(commande: any) {
    this.commandeService.onPrint().subscribe((data) => {
      //let response: any = data;
      window.open('https://www.dki-t.com/server/public/print/facture/numero/' + commande.numero, "_blank");
    });
  }

  printLivrables(ligne: any) {
    this.commandeService.onPrint().subscribe((data) => {
      //let response: any = data;
      window.open('https://www.dki-t.com/server/public/print/pre-facturation/numero/' + ligne.id, "_blank");
    });
  }

  // Print Ticket
  printTicket(ticket: any) {
    localStorage.removeItem('ticket')
    localStorage.setItem('ticket', JSON.stringify(ticket));
    window.open('/#/print-ticket', "_blank");
  };

  printBordereau(commande: any) {
    this.commandeService.onPrint().subscribe((data) => {
      //let response: any = data;
      window.open('https://www.dki-t.com/server/public/print/bordereau/numero/' + commande.numero, "_blank");
    });
  }

  printReglement(commande: any) {
    this.commandeService.onPrint().subscribe((data) => {
      //let response: any = data;
      window.open('https://www.dki-t.com/server/public/print/facture/reglements/numero/' + commande.numero, "_blank");
    });
  }

  printOneReg(id: number) {
    this.commandeService.onPrint().subscribe((data) => {
      //let response: any = data;
      window.open('https://www.dki-t.com/server/public/print/facture/reglement/numero/' + id, "_blank");
    });
  }

  sendFactureWhatsApp(commande: any) {
    this.commandeService.sendFactureWhatsApp(commande.numero).subscribe((response: any) => {
      if (response.whatsapp_link) {
        window.open(response.whatsapp_link, "_blank");
      } else {
        this.toastrService.warning("Impossible d'envoyer la facture sur WhatsApp");
      }
    }, error => {
      console.error("Erreur lors de l'envoi de la facture :", error);
    });
  }

  onSubmitUpdatePhone() {
    if (this.commande.code_client == "0") {
      this.toastrService.warning("Impossible de faire la mise à jour car ce client n'existe pas");
    } else {
      this.updateInfo.id = this.commande.id;
      this.commandeService.updateInfo(this.updateInfo).subscribe({
        next: (data: any) => {
          let resp: any = data;
          this.updateInfo.phone = '';
          this.updateInfo.id = 0;
          this.toastrService.success('Numéro client mis à jour !');
          this.detail(resp.commande);
          if (resp.commande.numero_client) {
            this.sendFactureWhatsApp(resp.commande);
          }
        },
        error: (err: { error: { message: any; }; }) => {
          console.log(err.error.message);
        }
      });
    }
  }

  /*printTicket() {
    window.open('/#/print-ticket', "_blank");
  };*/

}


