import { AbstractControl,ValidatorFn } from '@angular/forms';
 
export function forbiddenNamesValidator(Services: any[]): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
    
    //console.log(Services)
        const index = Services.findIndex(Service => {
        return new RegExp("^" + Service.name + "$").test(control.value);
      });
      return index < 0 ? { forbiddenNames: { value: control.value } } : null;
    
    
    };
  }