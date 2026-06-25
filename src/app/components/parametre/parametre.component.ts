import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ParametreService } from 'src/app/services/parametre.service';
import { UserService } from 'src/app/services/user.service';
declare var $: any;

@Component({
  selector: 'app-parametre',
  templateUrl: './parametre.component.html',
  styleUrls: ['./parametre.component.scss']
})
export class ParametreComponent {

  setting!: any;
  msgError!:any;
  formUpdate!: FormGroup;

  stgFile!: any ;
  logoURL!: any;

  listModels!:any[];
  template!:any;

  listYears:any=[];
  yearNow: any;

  constructor(public parametreService: ParametreService, public userService:UserService,
              public router:Router, public toastrService: ToastrService, private datePipe : DatePipe) { }
              get fUpdate() {return this.formUpdate.controls}

  ngOnInit(): void {
    this.yearNow = this.getYear(new Date(Date.now()));
    this.getYears(this.yearNow);
    this.getSetting();
    this.initFormUp();
    this.getModels();
  }

  getSetting(){
    if(localStorage.getItem("setting") != null){
      const data:any = localStorage.getItem('setting');
      this.setting = JSON.parse(this.userService.decrypt(data));
    }
  }

  initFormUp() {
    this.formUpdate = new FormGroup({
      entreprise: new FormControl(this.setting.entreprise, [Validators.required]),
      phone1: new FormControl(this.setting.phone1, [Validators.required]),
      email: new FormControl(this.setting.email, [Validators.required]),
      adresse: new FormControl(this.setting.adresse, [Validators.required]),
      archive: new FormControl(this.setting.archive, [Validators.required]),
    });
  }

  getYears(year: number){
    for (var i = 2014; i <= year; i++) {
      this.listYears.push(i);
    }
  }

  onSelectFile(event: any) {
    if (event.target.files.length > 0){
      const file = event.target.files[0];
      this.stgFile = file;

      var mimeType = event.target.files[0].type;
      if (mimeType.match(/image\/*/) == null) {
        alert( 'Only images are supported.');
        return;
      }

      var reader = new FileReader();
      reader.readAsDataURL(this.stgFile);
      reader.onload = (_event) => {
        this.logoURL = reader.result;
      }

      const formData = new  FormData();

      formData.append('logo',this.stgFile);
      this.parametreService.updateLogo(formData).subscribe(
        data => {
          localStorage.removeItem('setting');
          localStorage.setItem('setting', JSON.stringify(data));
          this.getSetting();
          this.toastrService.success('Logo changé !');
      });
    }
  }

  getModels(){
    this.parametreService.getModels().subscribe(
      data => {
        let response: any = data;
        this.listModels = response;
    });
  }

  Update_model(id : any){
    this.parametreService.onUpdate_model(id).subscribe({
      next: data => {
        this.getModels();
      },
      error: err => {
        console.log(err.error.message);
      }
    });
  }

  onDetail(img : any){
    this.template = img;
    $('#updateModal').modal('toggle');
  }

  onSelect(){
    $('#file').click();
  }

  onUpdate(){
    this.parametreService.updateData(this.formUpdate.value).subscribe({
      next: data => {
        localStorage.removeItem('setting');
        localStorage.setItem('setting', JSON.stringify(data));
        this.getSetting();
        this.toastrService.success('Informations mises à jour!');
      },
      error: err => {
        console.log(err.error.message);
      }
    });
  }

  getYear(date:any){
    return this.datePipe.transform(date, 'yyyy');
  }

}
