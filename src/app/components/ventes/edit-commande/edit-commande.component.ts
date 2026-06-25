import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Commande } from 'src/app/models/commande';
import { LigneCommande } from 'src/app/models/ligne-commande';
import { Produit } from 'src/app/models/produit';
import { ClientService } from 'src/app/services/client.service';
import { CommandeService } from 'src/app/services/commande.service';
import { DossierService } from 'src/app/services/dossier.service';
import { LigneCommandeService } from 'src/app/services/ligne-commande.service';
import { ProduitService } from 'src/app/services/produit.service';
import { UserService } from 'src/app/services/user.service';
declare var $: any;

@Component({
  selector: 'app-edit-commande',
  templateUrl: './edit-commande.component.html',
  styleUrls: ['./edit-commande.component.scss']
})

export class EditCommandeComponent implements OnInit {

  formDossier!: FormGroup;
  formClient!: FormGroup;
  fUpdateCommande!: FormGroup;

  maxIdCmd!: number;
  ligneCommande!: LigneCommande;
  nbrProduit!: number;

  date!: any;
  heure: any;

  isValid: boolean = true;

  // Var Form Commande
  id!: number;
  numero!: number;
  date_comm!: string;
  heure_comm!: string;
  valid!: boolean;
  etat!: boolean;
  totht!: number;
  reduction!: number;
  restant: number = 0;
  versement: number = 0;
  net!: number;
  tottva!: number;
  auteur!: number;
  id_client!: any;
  nom_client!: any;
  code_client!: any;
  numero_client!: any;
  email_client!: any;
  totttc!: number;

  editeLigne!: boolean;
  isDisable: boolean = false;
  isClick: boolean = false;
  commande!: any;
  //client!: any;
  dossier!: any;

  client!: any;

  // Add Ligne Facture
  designation: any = '';
  qty: number = 0;
  prix: number = 0;
  prix_achat: number = 0;

  clientAutre: any;
  // ms erreur
  msg_nom: any;

  searchSelect = '';
  searchSelectProd = '';
  searchSelectProduit = '';
  selectedClient: any = null;
  selectedProduit: any = null;

  showDropdown = false;
  showDropdownProd = false;
  isSelect = false;

  constructor(public produitService: ProduitService, public ligneCommandeService: LigneCommandeService,
    public commandeService: CommandeService, public userService: UserService, public clientService: ClientService,
    public dossierService: DossierService, public toastrService: ToastrService, public formBuilder: FormBuilder) { }
  get fClient() { return this.formClient.controls }
  get fDossier() { return this.formDossier.controls }
  get formUpdateCommande() { return this.fUpdateCommande.controls }

  ngOnInit(): void {
    this.getProduits();
    this.getClients();
    this.ligneCommande = new LigneCommande();
    this.initFormClient();
    this.initFormCommande();
    if (localStorage.getItem('commande') != null) {
      this.commande = JSON.parse(localStorage.getItem('commande')!);
      this.ligneCommandeService.listLigneCommande = JSON.parse(localStorage.getItem('listLigneCommande')!);
      var clt = JSON.parse(localStorage.getItem('client')!);
      this.dossier = JSON.parse(localStorage.getItem('dossier')!);
      if (this.commande.code_client == "0") {
        this.isSelect = true;
        this.clientAutre = this.commande.nom_client;
      } else {
        this.isSelect = false;
        this.selectedClient = clt;
        this.selectClient(this.selectedClient);
      }
      this.id = this.commande.id;
      this.numero = this.commande.numero;
      this.date_comm = this.commande.date_comm;
      console.log(this.date_comm);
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

      let total = 0;
      for (var i = 0; i < this.ligneCommandeService.listLigneCommande.length; i++) {
        if (this.ligneCommandeService.listLigneCommande[i].totht) {
          total += this.ligneCommandeService.listLigneCommande[i].totht;
          this.totht = total;
        }
        this.getTtc();
      }
    }
  }

  get filteredClient() {
    return this.clientService.listClient.filter(client =>
      client.name.toLowerCase().includes(this.searchSelect.toLowerCase())
    );
  }

  selectClient(client: any) {
    if (client == 'autre') {
      this.isSelect = true;
    } else {
      this.clientAutre = null;
      this.isSelect = false;
      this.selectedClient = client;
      this.client = client.name; // Mettre à jour le nom du client sélectionné
      this.nom_client = client.name; // Mettre à jour l'ID du client sélectionné
      this.id_client = client.id; // Mettre à jour l'ID du client sélectionné
      this.code_client = client.code;
      this.numero_client = client.numero;
      this.searchSelect = '';
      this.showDropdown = false; // Fermer le dropdown après la sélection
    }
  }

  get filteredProduit() {
    return this.produitService.listProduits.filter(produit =>
      produit.designation.toLowerCase().includes(this.searchSelectProduit.toLowerCase())
    );
  }

  selectProduit(produit: any) {
    this.selectedProduit = produit;
    this.designation = produit.designation;
    this.prix = produit.prix;
    this.prix_achat = produit.prix_achat;
    this.qty = 0.5;
    this.searchSelectProduit = '';
    this.showDropdownProd = false;
  }

  initFormCommande() {
    this.fUpdateCommande = this.formBuilder.group({
      id: this.id,
      numero: this.numero,
      date_comm: '',
      heure_comm: '',
      auteur: '',
      id_client: 1,
      nom_client: this.client,
      reduction: 0,
      versement: 0,
      restant: 0,
      net: 0,
      totht: 0,
      tottva: 0,
      totttc: 0,
      ligneCommande: [],
    });
  }

  dafaForm() {
    this.formUpdateCommande['id'].setValue(this.id);
    this.formUpdateCommande['numero'].setValue(this.numero);
    this.formUpdateCommande['date_comm'].setValue(this.date_comm);
    this.formUpdateCommande['heure_comm'].setValue(this.heure_comm);
    this.formUpdateCommande['id_client'].setValue(this.id_client);
    this.formUpdateCommande['nom_client'].setValue(this.client);
    this.formUpdateCommande['auteur'].setValue(this.userService.name);
    this.formUpdateCommande['totht'].setValue(this.totht);
    this.formUpdateCommande['reduction'].setValue(this.reduction);
    this.formUpdateCommande['net'].setValue(this.net);
    this.formUpdateCommande['tottva'].setValue(this.tottva);
    this.formUpdateCommande['totttc'].setValue(this.totttc);
    if (this.commande.versement != 0) {
      this.formUpdateCommande['restant'].setValue(this.restant);
    } else {
      this.formUpdateCommande['restant'].setValue(this.net);
    }
    this.formUpdateCommande['versement'].setValue(this.versement);
    this.formUpdateCommande['ligneCommande'].setValue(this.ligneCommandeService.listLigneCommande);
  }

  initFormClient() {
    this.formClient = new FormGroup({
      name: new FormControl('', [Validators.required]),
      phone: new FormControl(''),
      surnom: new FormControl(''),
      address: new FormControl(''),
      auteur: new FormControl(this.userService.name)
    });
  }

  onSubmitClient() {
    this.formClient.value.auteur = this.userService.name;
    this.clientService.createData(this.formClient.value).subscribe({
      next: (data: any) => {
        let resp: any = data;
        if (resp.msg_client) {
          this.msg_nom = resp.msg_client;
        } else {
          this.initFormClient();
          this.toastrService.success('Client ' + resp.data.name + ' ajouté !');
          this.clientService.getAll().subscribe(
            data => {
              this.clientService.listClient = data;
            });
          this.selectClient(resp.data);
        }
      },
      error: (err: { error: { message: any; }; }) => {
        console.log(err.error.message);
      }
    });
  }

  getProduits() {
    this.produitService.getAllProduct().subscribe(
      data => {
        this.produitService.listProduits = data;
      });
  }

  getClients() {
    this.clientService.getAll().subscribe(
      data => {
        this.clientService.listClient = data;
      });
  }

  onchange(produit: Produit) {
    // push vers Ligne Commande choix
    if (produit.isselected == true) {
      this.ligneCommande.commande = 0;
      this.ligneCommande.codeProduit = produit.code;
      this.ligneCommande.produit = produit.designation;
      this.ligneCommande.qtyProduit = produit.qty;
      this.ligneCommande.qty = 0.5;
      this.ligneCommande.prix = produit.prix;
      this.ligneCommande.prix_achat = produit.prix_achat;
      this.ligneCommande.totht = this.ligneCommande.qty * this.ligneCommande.prix;
      this.ligneCommande.auteur = this.userService.name;
      this.ligneCommandeService.listLigneCommande.push(this.ligneCommande);
      localStorage.removeItem('listLigneCommande')
      localStorage.setItem('listLigneCommande', JSON.stringify(this.ligneCommandeService.listLigneCommande));
      this.nbrProduit = this.ligneCommandeService.listLigneCommande.length;
      this.ligneCommande = new LigneCommande();
      this.calcul();
    } else {
      this.deleteLigneCommande(produit.code);
    }
  }

  // Calcule Totat Ht
  calcul() {
    let total = 0;
    if (this.ligneCommandeService.listLigneCommande.length > 0) {
      for (var i = 0; i < this.ligneCommandeService.listLigneCommande.length; i++) {
        if (this.ligneCommandeService.listLigneCommande[i].totht) {
          total += this.ligneCommandeService.listLigneCommande[i].totht;
          this.totht = total;
        }
        this.getTtc();
      }
      localStorage.removeItem('listLigneCommande')
      localStorage.setItem('listLigneCommande', JSON.stringify(this.ligneCommandeService.listLigneCommande));
    } else {
      this.removeLcmd()
    }
    return total;
  }

  // Calcule Totat TTC
  getTtc() {
    this.totttc = (this.totht + (this.totht * this.tottva) / 100);
    this.net = this.totttc - this.reduction;
    this.restant = this.net - this.versement;
  }

  deleteLigneCommande(index: number) {
    console.log(index);
    if (index >= 0 && index < this.ligneCommandeService.listLigneCommande.length) {
      // Supprime l'élément à l'index donné
      this.ligneCommandeService.listLigneCommande.splice(index, 1);
    }
    this.calcul();
  }

  openClient() {
    this.formClient.reset();
  }

  openDossier() {
    this.formDossier.reset();
  }

  // Remove Ligne Commande
  removeLcmd() {
    localStorage.removeItem("listLigneCommande");
    this.ligneCommandeService.listLigneCommande = [];
    this.totht = 0;
    this.tottva = 0;
    this.totttc = 0;
    this.reduction = 0;
    this.net = 0;
  }

  //Décrémenter
  incremente(pi: LigneCommande) {
    pi.qty = pi.qty + 0.5;
    pi.totht = pi.qty * pi.prix;
    this.calcul();
  }

  //Incrémenter
  decremente(pi: LigneCommande) {
    if (pi.qty != 0.5) {
      pi.qty = pi.qty - 0.5;
      pi.totht = pi.qty * pi.prix;
    }
    this.calcul();
  }

  // Edit Line
  editDomain(p: LigneCommande) {
    this.editeLigne = true
    p.editable = !p.editable;
  }

  // Edit Line Valid
  editDomainValid(p: LigneCommande) {
    this.editeLigne = false;
    p.editable = !p.editable;
    p.totht = p.qty * p.prix;
    this.calcul();
  }

  editDomainDataBase(p: any) {
    if (!p.editable) {
      this.editeLigne = true
    } else {
      this.editeLigne = false
    }
    p.editable = !p.editable;

    this.ligneCommandeService.getLigneCommande(p.id).subscribe(data => {
      let ligneCommande: any = data;
      p.totht = p.qty * p.prix;
      this.calcul();
    })
  }

  addLigne() {
    if (this.searchSelectProduit == '' && this.selectedProduit == null) {
      this.toastrService.warning('Veuillez sélectionner un produit !');
    } else {
      if (this.designation == null || this.designation == '') {
        this.designation = this.searchSelectProduit;
        this.searchSelectProduit = '';
        this.showDropdownProd = false;
      }
      // push vers Ligne Commande choix   
      this.ligneCommande.produit = this.designation;
      this.ligneCommande.qty = this.qty;
      this.ligneCommande.prix = this.prix;
      this.ligneCommande.prix_achat = this.prix_achat;
      this.ligneCommande.totht = this.ligneCommande.qty * this.ligneCommande.prix;
      this.ligneCommande.auteur = this.userService.name;
      this.ligneCommandeService.listLigneCommande.push(this.ligneCommande);
      localStorage.removeItem('listLigneCommande')
      localStorage.setItem('listLigneCommande', JSON.stringify(this.ligneCommandeService.listLigneCommande));
      this.nbrProduit = this.ligneCommandeService.listLigneCommande.length;
      this.ligneCommande = new LigneCommande();
      this.calcul();
      this.searchSelectProduit == ''
      this.selectedProduit = null;
      this.designation = null;
      this.qty = 0;
      this.prix = 0;
      this.prix_achat = 0;
    }
  }

  onSubmitUpdateCommande() {
    this.isDisable = true;
    this.isClick = true;
    this.dafaForm();
    if (this.clientAutre) {
      this.formUpdateCommande['nom_client'].setValue(this.clientAutre);
    }
    this.commandeService.update(this.fUpdateCommande.value).subscribe(
      data => {
        let resp: any = data;
        this.toastrService.success('Commande numero ' + resp.commande.numero + ' mise à jour !');
        this.commandeService.detail(resp.commande);
      });
  }

  retour() {
    this.commandeService.detail(this.commande);
  }

  /**************************** Search Filter Designation *******************************/
  searchDesignation() {
    let input: any, filter, table: any, tr, i;

    input = document.getElementById("InputDesign");
    filter = input.value.toUpperCase();
    table = document.getElementById("tableProduit");
    tr = table.getElementsByTagName("tr");

    for (i = 0; i < tr.length; i++) {
      var td0 = tr[i].getElementsByTagName("td")[1];

      if (td0) {
        var txtValue0 = td0.textContent || td0.innerHTML;
        if (
          txtValue0.toUpperCase().indexOf(filter) == 0
        ) {
          tr[i].style.display = "";
        } else {
          tr[i].style.display = "none";
        }
      }
    }
  }

  /**************************** Search Filter Famille *******************************/
  searchFamille() {
    let input: any, filter, table: any, tr, i;

    input = document.getElementById("InputMifa");
    filter = input.value.toUpperCase();
    table = document.getElementById("tableProduit");
    tr = table.getElementsByTagName("tr");

    for (i = 0; i < tr.length; i++) {
      var td0 = tr[i].getElementsByTagName("td")[4];

      if (td0) {
        var txtValue0 = td0.textContent || td0.innerHTML;
        if (
          txtValue0.toUpperCase().indexOf(filter) == 0
        ) {
          tr[i].style.display = "";
        } else {
          tr[i].style.display = "none";
        }
      }
    }
  }

  /**************************** Search Filter Reference *******************************/
  searchReference() {
    let input: any, filter, table: any, tr, i;

    input = document.getElementById("InputRef");
    filter = input.value.toUpperCase();
    table = document.getElementById("tableProduit");
    tr = table.getElementsByTagName("tr");

    for (i = 0; i < tr.length; i++) {
      var td0 = tr[i].getElementsByTagName("td")[5];

      if (td0) {
        var txtValue0 = td0.textContent || td0.innerHTML;
        if (
          txtValue0.toUpperCase().indexOf(filter) == 0
        ) {
          tr[i].style.display = "";
        } else {
          tr[i].style.display = "none";
        }
      }
    }
  }
}
