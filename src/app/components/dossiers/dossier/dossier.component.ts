import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ClientService } from 'src/app/services/client.service';
import { DossierService } from 'src/app/services/dossier.service';
import { UserService } from 'src/app/services/user.service';
declare var $: any;

@Component({
  selector: 'app-dossier',
  templateUrl: './dossier.component.html',
  styleUrls: ['./dossier.component.scss']
})
export class DossierComponent implements OnInit {

  page: number = 1;
  defaultItem: number = 12;
  nbrDossier: number = 0;
  nbrPage: number = 0;

  listDossier!: any[];

  firstRoleName: string | null = null; // Contiendra le premier nom de rôle
  isPane: boolean = false;

  constructor(public userService: UserService, public clientService: ClientService,
    public router: Router, public dossierService: DossierService,
    public toastrService: ToastrService) { }

  ngOnInit(): void {
    this.getAllDossier();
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

  getAllDossier() {
    this.dossierService.getAll().subscribe((data) => {
      let resp: any = data;
      this.listDossier = resp;
      this.nbrDossier = this.listDossier.length;
      this.nbrPage = Math.ceil(this.nbrDossier / this.defaultItem);
    });
  }

  search() {
    this.page = 1;
    let search: any = $("#inputSearch").val();
    if (search) {
      this.dossierService.searchDossier(search).subscribe(
        data => {
          let resp: any = data;
          this.listDossier = resp;
          this.nbrDossier = this.listDossier.length;
        });
    } else {
      this.getAllDossier();
    }
  }

  getDossier(dossier: any) {
    localStorage.removeItem('dossier');
    localStorage.setItem('dossier', JSON.stringify(dossier));
    this.router.navigate(['/dossier-detail']);
  }

}
