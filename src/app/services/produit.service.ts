import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProduitService {

  private url = "https://www.dki-t.com/server/public/api";

  private produits = `${this.url}/produit/produits`;
  private categories = `${this.url}/produit/categories`;
  private produit = `${this.url}/produit/produit`;
  private created = `${this.url}/produit/create`;
  private update = `${this.url}/produit/update`;
  private produitByCode = `${this.url}/produit/codeProduit`;
  private deleted = `${this.url}/produit/delete`;
  private search = `${this.url}/produit/search`;
  private produitByCategory = `${this.url}/produit/searchBycategory`;
  private qtyOn = `${this.url}/produit/searchByQtyOn`;
  private qtyOff = `${this.url}/produit/searchByQtyOff`;
  private qtyAlert = `${this.url}/produit/searchByQtyAlert`;
  private prodsBycodeFn = `${this.url}/produit/produitsBycodeFn`;


  listProduits!: any[];

  constructor(private http: HttpClient) { }

  getAllProduct(): Observable<any> {
    return this.http.get(this.produits);
  }

  getAllCategories(): Observable<any> {
    return this.http.get(this.categories);
  }

  getProductByCategory(category: any): Observable<Object> {
    return this.http.get(`${this.produitByCategory}/${category}`);
  }

  getProductByQtyOn(): Observable<any> {
    return this.http.get(this.qtyOn);
  }

  getProductByQtyOff(): Observable<any> {
    return this.http.get(this.qtyOff);
  }

  getProductByQtyAlert(): Observable<any> {
    return this.http.get(this.qtyAlert);
  }

  createProduit(data: any) {
    return this.http.post(`${this.created}`, data);
  }

  updateProduit(data: any) {
    return this.http.post(`${this.update}`, data);
  }

  delete(id: number): Observable<any> {
    return this.http.get(`${this.deleted}/${id}`, { responseType: 'text' });
  }

  onPrint(): Observable<any> {
    return this.http.get(`https://www.dki-t.com/server/public/api/print`);
  }

  getProduit(id: number): Observable<Object> {
    return this.http.get(`${this.produit}/${id}`);
  }

  getProduitByCode(code: any): Observable<Object> {
    return this.http.get(`${this.produitByCode}/${code}`);
  }

  searchProduit(search: any): Observable<Object> {
    return this.http.get(`${this.search}/${search}`);
  }

  getProduitsByCodeFn(code: any): Observable<any> {
    return this.http.get(`${this.prodsBycodeFn}/${code}`);
  }

}
