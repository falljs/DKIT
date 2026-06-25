import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { LigneDevis } from 'src/app/models/ligne-devis';
import { Produit } from 'src/app/models/produit';
import { ClientService } from 'src/app/services/client.service';
import { DevisService } from 'src/app/services/devis.service';
import { DossierService } from 'src/app/services/dossier.service';
import { LigneDevisService } from 'src/app/services/ligne-devis.service';
import { ProduitService } from 'src/app/services/produit.service';
import { UserService } from 'src/app/services/user.service';
declare var $: any;

@Component({
  selector: 'app-edit-devis',
  templateUrl: './devis-edit.component.html',
  styleUrls: ['./devis-edit.component.scss']
})

export class DevisEditComponent implements OnInit {

  formDossier!: FormGroup;
  formClient!: FormGroup;
  fUpdateDevis!: FormGroup;

  maxIdCmd!: number;
  ligneDevis!: LigneDevis;
  nbrProduit!: number;

  date!: any;
  heure: any;

  isValid: boolean = true;

  // Var Form Devis
  id!: number;
  numero!: number;
  date_devis!: string;
  heure_devis!: string;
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
  devis!: any;

  client!: any;

  // Add Ligne Devis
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

  constructor(public produitService: ProduitService, public ligneDevisService: LigneDevisService,
    public userService: UserService, public clientService: ClientService, public devisService: DevisService,
    public dossierService: DossierService, public toastrService: ToastrService, public formBuilder: FormBuilder) { }
  get fClient() { return this.formClient.controls }
  get fDossier() { return this.formDossier.controls }
  get formUpdateDevis() { return this.fUpdateDevis.controls }

  ngOnInit(): void {
    this.getProduits();
    this.getClients();
    this.ligneDevis = new LigneDevis();
    this.initFormClient();
    this.initFormDevis();
    if (localStorage.getItem('devis') != null) {
      this.devis = JSON.parse(localStorage.getItem('devis')!);
      this.ligneDevisService.listLigneDevis = JSON.parse(localStorage.getItem('listLigneDevis')!);
      var clt = JSON.parse(localStorage.getItem('client')!);
      if (this.devis.code_client == "0") {
        this.isSelect = true;
        this.clientAutre = this.devis.nom_client;
      } else {
        this.isSelect = false;
        this.selectedClient = clt;
        this.selectClient(this.selectedClient);
      }
      this.id = this.devis.id;
      this.numero = this.devis.numero;
      this.date_devis = this.devis.date_devis;
      this.heure_devis = this.devis.heure_devis;
      this.valid = this.devis.valid;
      this.etat = this.devis.etat;
      this.totht = this.devis.totht;
      this.reduction = this.devis.reduction;
      this.restant = this.devis.restant;
      this.versement = this.devis.versement;
      this.net = this.devis.net;
      this.tottva = this.devis.tottva;
      this.auteur = this.userService.name;
      this.totttc = this.devis.totttc;

      let total = 0;
      for (var i = 0; i < this.ligneDevisService.listLigneDevis.length; i++) {
        if (this.ligneDevisService.listLigneDevis[i].totht) {
          total += this.ligneDevisService.listLigneDevis[i].totht;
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

  initFormDevis() {
    this.fUpdateDevis = this.formBuilder.group({
      id: this.id,
      numero: this.numero,
      date_devis: '',
      heure_devis: '',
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
      ligneDevis: [],
    });
  }

  dafaForm() {
    this.formUpdateDevis['id'].setValue(this.id);
    this.formUpdateDevis['numero'].setValue(this.numero);
    this.formUpdateDevis['date_devis'].setValue(this.date_devis);
    this.formUpdateDevis['heure_devis'].setValue(this.heure_devis);
    this.formUpdateDevis['id_client'].setValue(this.id_client);
    this.formUpdateDevis['nom_client'].setValue(this.client);
    this.formUpdateDevis['auteur'].setValue(this.userService.name);
    this.formUpdateDevis['totht'].setValue(this.totht);
    this.formUpdateDevis['reduction'].setValue(this.reduction);
    this.formUpdateDevis['net'].setValue(this.net);
    this.formUpdateDevis['tottva'].setValue(this.tottva);
    this.formUpdateDevis['totttc'].setValue(this.totttc);
    if (this.devis.versement != 0) {
      this.formUpdateDevis['restant'].setValue(this.restant);
    } else {
      this.formUpdateDevis['restant'].setValue(this.net);
    }
    this.formUpdateDevis['versement'].setValue(this.versement);
    this.formUpdateDevis['ligneDevis'].setValue(this.ligneDevisService.listLigneDevis);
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
    // push vers Ligne Devis choix
    if (produit.isselected == true) {
      this.ligneDevis.devis = 0;
      this.ligneDevis.codeProduit = produit.code;
      this.ligneDevis.produit = produit.designation;
      this.ligneDevis.qtyProduit = produit.qty;
      this.ligneDevis.qty = 0.5;
      this.ligneDevis.prix = produit.prix;
      this.ligneDevis.prix_achat = produit.prix_achat;
      this.ligneDevis.totht = this.ligneDevis.qty * this.ligneDevis.prix;
      this.ligneDevis.auteur = this.userService.name;
      this.ligneDevisService.listLigneDevis.push(this.ligneDevis);
      localStorage.removeItem('listLigneDevis')
      localStorage.setItem('listLigneDevis', JSON.stringify(this.ligneDevisService.listLigneDevis));
      this.nbrProduit = this.ligneDevisService.listLigneDevis.length;
      this.ligneDevis = new LigneDevis();
      this.calcul();
    } else {
      this.deleteLigneDevis(produit.code);
    }
  }

  // Calcule Totat Ht
  calcul() {
    let total = 0;
    if (this.ligneDevisService.listLigneDevis.length > 0) {
      for (var i = 0; i < this.ligneDevisService.listLigneDevis.length; i++) {
        if (this.ligneDevisService.listLigneDevis[i].totht) {
          total += this.ligneDevisService.listLigneDevis[i].totht;
          this.totht = total;
        }
        this.getTtc();
      }
      localStorage.removeItem('listLigneDevis')
      localStorage.setItem('listLigneDevis', JSON.stringify(this.ligneDevisService.listLigneDevis));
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

  deleteLigneDevis(index: number) {
    if (index >= 0 && index < this.ligneDevisService.listLigneDevis.length) {
      // Supprime l'élément à l'index donné
      this.ligneDevisService.listLigneDevis.splice(index, 1);
    }
    this.calcul();
  }

  openClient() {
    this.formClient.reset();
  }

  openDossier() {
    this.formDossier.reset();
  }

  // Remove Ligne Devis
  removeLcmd() {
    localStorage.removeItem("listLigneDevis");
    this.ligneDevisService.listLigneDevis = [];
    this.totht = 0;
    this.tottva = 0;
    this.totttc = 0;
    this.reduction = 0;
    this.net = 0;
  }

  //Décrémenter
  incremente(pi: LigneDevis) {
    pi.qty = pi.qty + 0.5;
    pi.totht = pi.qty * pi.prix;
    this.calcul();
  }

  //Incrémenter
  decremente(pi: LigneDevis) {
    if (pi.qty != 0.5) {
      pi.qty = pi.qty - 0.5;
      pi.totht = pi.qty * pi.prix;
    }
    this.calcul();
  }

  // Edit Line
  editDomain(p: LigneDevis) {
    this.editeLigne = true
    p.editable = !p.editable;
  }

  // Edit Line Valid
  editDomainValid(p: LigneDevis) {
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

    this.ligneDevisService.getLigneDevis(p.id).subscribe(data => {
      let ligneDevis: any = data;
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
      this.ligneDevis.produit = this.designation;
      this.ligneDevis.qty = this.qty;
      this.ligneDevis.prix = this.prix;
      this.ligneDevis.prix_achat = this.prix_achat;
      this.ligneDevis.totht = this.ligneDevis.qty * this.ligneDevis.prix;
      this.ligneDevis.auteur = this.userService.name;
      this.ligneDevisService.listLigneDevis.push(this.ligneDevis);
      localStorage.removeItem('listLigneDevis')
      localStorage.setItem('listLigneDevis', JSON.stringify(this.ligneDevisService.listLigneDevis));
      this.nbrProduit = this.ligneDevisService.listLigneDevis.length;
      this.ligneDevis = new LigneDevis();
      this.calcul();
      this.searchSelectProduit == ''
      this.selectedProduit = null;
      this.designation = null;
      this.qty = 0;
      this.prix = 0;
      this.prix_achat = 0;
    }
  }

  onSubmitUpdateDevis() {
    this.isDisable = true;
    this.isClick = true;
    this.dafaForm();
    if (this.clientAutre) {
      this.formUpdateDevis['nom_client'].setValue(this.clientAutre);
    }

    this.devisService.update(this.fUpdateDevis.value).subscribe(
      data => {
        let resp: any = data;
        this.toastrService.success('devis numero ' + resp.devis.numero + ' mise à jour !');
        this.devisService.detail(resp.devis);
      });
  }

  retour() {
    this.devisService.detail(this.devis);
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
