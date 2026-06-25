import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Produit } from 'src/app/models/produit';
import * as pdfMake from "pdfmake/build/pdfmake";
import * as pdfFonts from "pdfmake/build/vfs_fonts";
import { ParametreService } from 'src/app/services/parametre.service';
import { ProduitService } from 'src/app/services/produit.service';
import { UserService } from 'src/app/services/user.service';
(pdfMake as any).vfs = pdfFonts.pdfMake.vfs;
import type { TDocumentDefinitions } from 'pdfmake/interfaces';
declare var $: any;

@Component({
  selector: 'app-produit',
  templateUrl: './produit.component.html',
  styleUrls: ['./produit.component.scss']
})
export class ProduitComponent implements OnInit {

  page: number = 1;
  nbrProduit: number = 0;
  defaultItem: number = 12;
  produits!: Produit[];
  categories!: [];
  form!: FormGroup;
  formUp!: FormGroup;
  id_Produit!: any;
  nbrPage: number = 0;
  totalQty: number = 0;
  totalPrix: number = 0;
  totalPrixGlobal: number = 0;
  totalPrixVente: number = 0;

  printQty: boolean = false;
  printCat: boolean = false;

  cat!: any;
  qty!: any;

  firstRoleName: string | null = null; // Contiendra le premier nom de rôle

  constructor(private produitService: ProduitService, public userService: UserService,
    public fb: FormBuilder, public toastrService: ToastrService,
    public parametreService: ParametreService, private datePipe: DatePipe) { }

  ngOnInit(): void {
    this.printCat = true;
    this.printQty = false;
    this.getProducts();
    this.initForm();
    this.initFormUp();
    this.getSetting();
    this.getAllCategories()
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

  //Get All product
  getProducts() {
    this.cat = '';
    this.qty = '';
    this.produitService.getAllProduct().subscribe(res => {
      this.produits = res;
      this.nbrProduit = this.produits.length;
      this.nbrPage = Math.ceil(this.nbrProduit / this.defaultItem);
      this.totalQty = 0;
      this.totalPrix = 0;
      this.totalPrixGlobal = 0;
      this.totalPrixVente = 0;

      for (var i = 0; i < this.produits.length; i++) {
        if (this.produits[i].qty) {
          this.totalQty += Math.round(this.produits[i].qty);
        } else {
          this.totalQty += Math.round(this.produits[i].qty);
        }

        if (this.produits[i].prix_achat) {
          // Use prix_achat for totalPrix calculation
          this.totalPrix += this.produits[i].prix_achat;

          this.totalPrixVente += this.produits[i].prix;

          this.totalPrixGlobal += this.produits[i].prix_achat * this.produits[i].qty;
        }
      }
    });
  }

  getAllCategories() {
    this.produitService.getAllCategories().subscribe(res => {
      this.categories = res;
    });
  }

  search() {
    this.page = 1;
    let search: any = $("#inputDesignation").val();
    if (search) {
      this.produitService.searchProduit(search).subscribe(
        res => {
          let data: any = res;
          this.produits = data;
          this.nbrProduit = this.produits.length;
        });
    } else {
      this.getProducts();
    }
  }

  OnChangeCategory(ctrl: any) {
    if (ctrl.value) {
      this.printCat = true;
      this.printQty = false;
      this.cat = ctrl.value;
      this.produitService.getProductByCategory(ctrl.value).subscribe(res => {
        let data: any = res;
        this.produits = data;
        this.nbrProduit = this.produits.length;
        this.nbrPage = Math.ceil(this.nbrProduit / this.defaultItem);
        this.totalQty = 0; this.totalPrix = 0; this.totalPrixGlobal = 0; this.totalPrixVente = 0;

        for (var i = 0; i < this.produits.length; i++) {
          if (this.produits[i].qty) {
            this.totalQty += Math.round(this.produits[i].qty);
          } else {
            this.totalQty += Math.round(this.produits[i].qty);
          }

          if (this.produits[i].prix_achat) {
            // Use prix_achat for totalPrix calculation
            this.totalPrix += this.produits[i].prix_achat;
            this.totalPrixVente += this.produits[i].prix;

            this.totalPrixGlobal += this.produits[i].prix_achat * this.produits[i].qty;
          }
        }
      });
    } else {
      this.printCat = true;
      this.printQty = false;
      this.cat = '';
      this.qty = '';
      this.getProducts();
    }
  }

  OnChangeQty(ctrl: any) {
    if (ctrl.value) {
      this.printQty = true;
      this.printCat = false;
      this.qty = ctrl.value;
      if (this.qty == 'qtyOn') {
        this.produitService.getProductByQtyOn().subscribe(res => {
          let data: any = res;
          this.produits = data;
          this.nbrProduit = this.produits.length;
          this.nbrPage = Math.ceil(this.nbrProduit / this.defaultItem);
          this.totalQty = 0; this.totalPrix = 0; this.totalPrixGlobal = 0; this.totalPrixVente = 0;
          for (var i = 0; i < this.produits.length; i++) {
            if (this.produits[i].qty) {
              this.totalQty += Math.round(this.produits[i].qty);
            } else {
              this.totalQty += Math.round(this.produits[i].qty);
            }

            if (this.produits[i].prix_achat) {
              // Use prix_achat for totalPrix calculation
              this.totalPrix += this.produits[i].prix_achat;
              this.totalPrixVente += this.produits[i].prix;

              this.totalPrixGlobal += this.produits[i].prix_achat * this.produits[i].qty;
            }
          }
        });
      } else if (this.qty == 'qtyAlert') {
        this.produitService.getProductByQtyAlert().subscribe(res => {
          let data: any = res;
          this.produits = data;
          this.nbrProduit = this.produits.length;
          this.nbrPage = Math.ceil(this.nbrProduit / this.defaultItem);
          this.totalQty = 0; this.totalPrix = 0; this.totalPrixGlobal = 0; this.totalPrixVente = 0;
          for (var i = 0; i < this.produits.length; i++) {
            if (this.produits[i].qty) {
              this.totalQty += Math.round(this.produits[i].qty);
            } else {
              this.totalQty += Math.round(this.produits[i].qty);
            }

            if (this.produits[i].prix_achat) {
              // Use prix_achat for totalPrix calculation
              this.totalPrix += this.produits[i].prix_achat;
              this.totalPrixVente += this.produits[i].prix;

              this.totalPrixGlobal += this.produits[i].prix_achat * this.produits[i].qty;
            }
          }
        });

      } else {
        this.produitService.getProductByQtyOff().subscribe(res => {
          let data: any = res;
          this.produits = data;
          this.nbrProduit = this.produits.length;
          this.nbrPage = Math.ceil(this.nbrProduit / this.defaultItem);
          this.totalQty = 0; this.totalPrix = 0; this.totalPrixGlobal = 0; this.totalPrixVente = 0;
          for (var i = 0; i < this.produits.length; i++) {
            if (this.produits[i].qty) {
              this.totalQty += Math.round(this.produits[i].qty);
            } else {
              this.totalQty += Math.round(this.produits[i].qty);
            }

            if (this.produits[i].prix_achat) {
              // Use prix_achat for totalPrix calculation
              this.totalPrix += this.produits[i].prix_achat;
              this.totalPrixVente += this.produits[i].prix;

              this.totalPrixGlobal += this.produits[i].prix_achat * this.produits[i].qty;
            }
          }
        });
      }

    } else {
      this.printCat = true;
      this.printQty = false;
      this.qty = '';
      this.cat = '';
      this.getProducts();
    }
  }

  getSetting() {
    this.parametreService.getSetting().subscribe((data) => {
      localStorage.setItem('setting', JSON.stringify(data));
    });
  }

  //Created product
  onSubmit() {
    if (this.form.value.qtyAlert > this.form.value.qty) {
      this.toastrService.error('La quantité alert doit être inférieure à la quantité en stock !');
    } else {
      this.form.value.auteur = this.userService.name;
      this.produitService.createProduit(this.form.value).subscribe(
        response => {
          let produit: any = response;
          this.getProducts();
          this.form.reset();
          this.initForm();
          this.toastrService.success('Produit ' + produit.designation + ' Ajouté !');
        });
    }
  }

  //init form created data
  initForm() {
    this.form = new FormGroup({
      designation: new FormControl('', [Validators.required]),
      qty: new FormControl(0, [Validators.required]),
      qtyAlert: new FormControl(0, [Validators.required]),
      prix: new FormControl(0),
      prix_achat: new FormControl(0),
      ref: new FormControl(''),
      famille: new FormControl(''),
      marque: new FormControl(''),
      description: new FormControl(''),
      auteur: new FormControl(this.userService.name)
    });
  }

  //init form updated data
  initFormUp() {
    this.formUp = new FormGroup({
      code: new FormControl('',),
      designation: new FormControl('', [Validators.required]),
      qty: new FormControl(0, [Validators.required]),
      qtyAlert: new FormControl(0),
      prix: new FormControl(0),
      prix_achat: new FormControl(0),
      ref: new FormControl(''),
      famille: new FormControl(''),
      marque: new FormControl(''),
      description: new FormControl(''),
      auteur: new FormControl(this.userService.name),

      approvisionner: new FormControl(0),
      new_prix_achat: new FormControl(0),
    });
  }

  get f() {
    return this.form.controls;
  }
  get fUp() {
    return this.form.controls;
  }

  //Update
  update(p: any) {
    this.formUp = new FormGroup({
      id: new FormControl(p.id),
      code: new FormControl(p.code),
      designation: new FormControl(p.designation, [Validators.required]),
      qty: new FormControl(p.qty, [Validators.required]),
      qtyAlert: new FormControl(p.qtyAlert, [Validators.required]),
      prix: new FormControl(p.prix),
      prix_achat: new FormControl(p.prix_achat),
      ref: new FormControl(p.ref),
      famille: new FormControl(p.famille),
      marque: new FormControl(p.marque),
      description: new FormControl(p.description),
      auteur: new FormControl(this.userService.name),

      approvisionner: new FormControl(0),
      new_prix_achat: new FormControl(0),

    });
  }

  onUpdate() {
    if (this.formUp.value.qtyAlert > this.formUp.value.qty) {
      this.toastrService.error('La quantité alert doit être inférieure à la quantité en stock !');
    } else {
      this.produitService.updateProduit(this.formUp.value).subscribe(res => {
        this.getProducts();
        this.form.reset();
        $('#modal-product-update').modal('toggle');
        this.toastrService.success('Produit modifié !');
      });
    }
  }

  modalDeleteProduit(id: number) {
    this.id_Produit = id;
  }

  deleteProduit() {
    this.produitService.delete(this.id_Produit).subscribe((data) => {
      this.getProducts();
      this.toastrService.warning('Produit supprimé !');
    });
  }

  async print() {
    let date: any = this.datePipe.transform(new Date(Date.now()), 'dd-MM-yyyy');
    let totalQty: number = this.totalQty;
    let totalPrix: any = Number(this.totalPrix).toLocaleString('en-GB');
    let totalPrixGlobal: any = Number(this.totalPrixGlobal).toLocaleString('en-GB');
    const data: any = localStorage.getItem('setting');
    let entreprise: any = JSON.parse(data);
    let docDefinition: any = {
      info: {
        title: 'Liste Produits du ' + date,
      },
      pageSize: 'A4',
      pageMargins: [5, 150, 5, 80],
      background: [
        {
          image: await this.getBase64ImageFromURL('/assets/img/entete_facture.png'),
          //height: 90,
          alignment: 'center',
          width: 570,
          margin: [5, 5, 0, 0],
        }
      ],

      header: function () {
        return [
          {
            text: 'Liste Produits',
            Blob: true,
            fontSize: 20,
            alignment: 'center',
            decoration: 'underline',
            lineHeight: 1.5,
            margin: [0, 100, 0, 0],
          },
          {
            text: 'Du ' + date,
            Blob: true,
            fontSize: 10,
            alignment: 'center',
            margin: [0, -5, 0, 0],
          },

        ]
      },


      footer: function (currentPage: any, pageCount: any) {
        var columns = [
          {
            widths: [400, -10],
            margin: [5, -10, 10, 0],
            table: {
              widths: ['*', '*', '*'],
              body: [
                [
                  {
                    text: 'TOTAL QTY',
                    style: 'ligneTable'
                  },
                  {
                    text: 'TOTAL PRIX U',
                    style: 'ligneTable'
                  },
                  {
                    text: 'TOTAL G',
                    style: 'ligneTable'
                  },

                ],
                // Body
                [
                  {
                    text: Math.round(totalQty),
                    style: 'tableDetailHeader'
                  },
                  {
                    text: totalPrix + " FCFA",
                    style: 'tableDetailHeader'
                  },
                  {
                    text: totalPrixGlobal + " FCFA",
                    style: 'tableDetailHeaderTTC'
                  },


                ],

              ]
            },
          },

          {
            text: entreprise.entreprise,
            width: 'auto',
            alignment: 'center',
            style: 'lettre'
          },
          {
            text: "Merci pour votre confiance",
            width: 'auto',
            alignment: 'center',
            style: 'lettre'
          },
          {
            text: "Et à très Bientôt",
            width: 'auto',
            alignment: 'center',
            style: 'lettre'
          },
          {
            text: 'Page ' + currentPage.toString() + ' / ' + pageCount,
            width: 'auto',
            alignment: 'right',
            margin: [0, -20, 15, 0],
            style: 'lettre'
          },

        ]
        var columns_2 = [
          {
            text: 'Page ' + currentPage.toString() + ' / ' + pageCount,
            alignment: 'right',
            fontSize: 10,
            margin: [0, 0, 0, 0],
          },

        ]

        if (currentPage == pageCount) {
          return columns;
        } else {
          return columns_2;
        }
      },

      content: [
        {
          columns: [
            [
              {
                table: {
                  heights: 290,
                  widths: [570, -10],
                  body: [
                    [
                      this.getListProduit(this.produits),
                    ]
                  ]
                },
                layout: {
                  defaultBorder: true,
                }

              }
            ]
          ],
        },
      ],

    };
    pdfMake.createPdf(docDefinition).open();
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

  getListProduit(lprod: Produit[]) {
    return {
      style: 'table',
      margin: [-5, -3, -5, 1],
      table: {
        widths: [25, 300, '*', '*'],
        body: [
          [
            {
              text: 'Qty',
              style: 'tableHeader'
            },
            {
              text: 'Designation',
              style: 'tableHeader'
            },
            {
              text: 'Prix U',
              style: 'tableHeader'
            },

            {
              text: 'Sous Total',
              style: 'tableHeader'
            },

          ],
          ...lprod.map(res => {
            return [res.qty, res.designation, Number(res.prix).toLocaleString('en-GB') + " F", Number(res.qty * res.prix).toLocaleString('en-GB') + " F"];
          })
        ]
      }
    };
  }

  printCategorie() {
    this.produitService.onPrint().subscribe((data) => {
      //let response: any = data;
      window.open('https://www.dki-t.com/server/public/print/produits/categorie/' + this.cat, "_blank");
    });
  }

  printQtyOn() {
    this.produitService.onPrint().subscribe((data) => {
      //let response: any = data;
      window.open('https://www.dki-t.com/server/public/print/produits/qtyOn', "_blank");
    });
  }

  printQtyOff() {
    this.produitService.onPrint().subscribe((data) => {
      //let response: any = data;
      window.open('https://www.dki-t.com/server/public/print/produits/qtyOff', "_blank");
    });
  }

  printQtyAlert() {
    this.produitService.onPrint().subscribe((data) => {
      //let response: any = data;
      window.open('https://www.dki-t.com/server/public/print/produits/qtyAlert', "_blank");
    });
  }

  printProduit() {
    this.produitService.onPrint().subscribe((data) => {
      //let response: any = data;
      window.open('https://www.dki-t.com/server/public/print/produits/', "_blank");
    });
  }

  exportPdf() {
    const safe = (val: any) => (val !== undefined && val !== null ? String(val) : 'N/A');

    // ✅ Calcul des totaux
    const totalQty = this.produits.reduce((sum, p) => sum + (Number(p.qty) || 0), 0);
    const totalPrixAchat = this.produits.reduce((sum, p) => sum + (Number(p.prix_achat) || 0), 0);
    const totalPrixGlobal = this.produits.reduce(
      (sum, p) => sum + ((Number(p.prix_achat) || 0) * (Number(p.qty) || 0)),
      0
    );

    // ✅ Formatage des nombres : milliers avec points, pas de virgules
    const formatPrice = (val: number) => {
      if (isNaN(val)) return '0';
      const rounded = Math.round(val);
      return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); // ex: 1000000 => "1.000.000"
    };

    // Quantité : conserve les décimales si nécessaire (jusqu'à 2), et utilise le point comme séparateur
    const formatQty = (val: number) => {
      if (isNaN(val)) return '0';
      const num = Number(val);
      if (Number.isInteger(num)) return num.toString();
      // garde jusqu'à 2 décimales, supprime les 0 superflus
      return (Math.round(num * 100) / 100).toString().replace(/\.?0+$/, '');
    };

    // ✅ Tableau principal
    const tableBody = [
      [
        { text: 'Code', style: 'tableHeader' },
        { text: 'Désignation', style: 'tableHeader' },
        { text: 'Qty', style: 'tableHeader', alignment: 'right' },
        { text: "Prix d'achat", style: 'tableHeader' },
        { text: 'Prix global', style: 'tableHeader' }
      ],
      ...this.produits.map(p => {
        const qty = Number(p.qty) || 0;
        const prixAchat = Number(p.prix_achat) || 0;
        const prixGlobal = prixAchat * qty;

        return [
          safe(p.code),
          safe(p.designation),
          { text: formatQty(qty), alignment: 'right' },
          { text: formatPrice(prixAchat), alignment: 'right' },
          { text: formatPrice(prixGlobal), alignment: 'right' }
        ];
      }),
      [
        { text: 'TOTAL', colSpan: 2, alignment: 'right', bold: true, fillColor: '#0000d6', color: 'white' },
        {},
        { text: formatQty(totalQty), bold: true, color: '#0000d6', alignment: 'right' },
        { text: formatPrice(totalPrixAchat), bold: true, color: '#0000d6', alignment: 'right' },
        { text: formatPrice(totalPrixGlobal), bold: true, color: '#0000d6', alignment: 'right' }
      ]
    ];

    // ✅ Définition du document PDF (paysage)
    const docDefinition: TDocumentDefinitions = {
      pageSize: 'A4',
      //pageOrientation: 'landscape',
      pageMargins: [20, 30, 20, 40],
      content: [
        {
          image: 'logoTaiba',
          width: 555,
          margin: [0, -10, 0, 10]
        },
        {
          text: 'Liste des Produits',
          style: 'title',
          margin: [0, 0, 0, 5]
        },
        {
          text: `Date d’export : ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`,
          alignment: 'right',
          fontSize: 8,
          italics: true,
          margin: [0, 0, 0, 5]
        },
        {
          table: {
            headerRows: 1,
            widths: ['auto', 'auto', 'auto', 80, 'auto'],
            body: tableBody
          },
          layout: 'lightHorizontalLines'
        }
      ],
      images: {
        logoTaiba: 'https://dki-t.com/server/public/print/entete_facture.jpg'
      },
      styles: {
        title: {
          fontSize: 18,
          bold: true,
          alignment: 'center',
          color: 'black',
          margin: [0, 0, 0, 10]
        },
        tableHeader: {
          fillColor: '#D3D3D3',
          color: 'black',
          bold: true,
          alignment: 'center'
        }
      },
      footer: (currentPage, pageCount) => ({
        text: `Page ${currentPage} sur ${pageCount}`,
        alignment: 'center',
        fontSize: 8,
        margin: [0, 10, 0, 0]
      })
    };

    // Génération du PDF
    pdfMake.createPdf(docDefinition).open();

  }

}
