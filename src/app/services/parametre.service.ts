import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
declare var $: any;

@Injectable({
  providedIn: 'root'
})
export class ParametreService {

  private url = "https://www.dki-t.com/server/public/api";
  public urlLogo = "https://www.dki-t.com/server/public/parametre/";
  public urlSetting = "https://iconestock.com/api/setting/iconestock"
  public urlEssaie = "https://iconestock.com/api/wave/payer_essaie/essaie"

  private setting = `${this.url}/parametre/setting`;
  private updated = `${this.url}/parametre/update`;
  private logo = `${this.url}/parametre/logo`;
  private models = `${this.url}/parametre/models`;
  private update_model = `${this.url}/parametre/update_model`;
  private payment = `${this.url}/wave/checkout`;
  private credit = `${this.url}/parametre/credit`;
  private updatePay = `${this.url}/parametre/updatePayment`;

  date_paye: any = '';
  payement: any = 0;
  counter: any = 0;
  difference: any = 0;
  reste_jour: any = 0;
  checkModalCredit: any = 0;

  constructor(private http: HttpClient) { }

  getSetting(): Observable<Object> {
    return this.http.get(`${this.setting}`);
  }

  updateData(data: Object): Observable<Object> {
    return this.http.post(`${this.updated}`, data);
  }

  onPrint(): Observable<any> {
    return this.http.get(`https://www.dki-t.com/server/public/api/print`);
  }

  updateLogo(formData: FormData): Observable<any> {
    return this.http.post(`${this.logo}`, formData);
  }

  onUpdate_model(id: number): Observable<Object> {
    return this.http.get(`${this.update_model}/${id}`);
  }

  getModels(): Observable<any> {
    return this.http.get(`${this.models}`);
  }

  getPayment(): Observable<Object> {
    return this.http.get(`${this.payment}`);
  }

  updateCredit(): Observable<Object> {
    return this.http.get(`${this.credit}`);
  }

  updatePayment(): Observable<Object> {
    return this.http.get(`${this.updatePay}`);
  }

  updatePaie() {
    this.updatePayment().subscribe((data) => {
    });
  }

  getSettingIconeStock(): Observable<Object> {
    return this.http.get(`${this.urlSetting}`);
  }

  getEssaieIconeStock(reference: string): Observable<Object> {
    return this.http.get(`${this.urlEssaie}/${reference}`);
  }

}
