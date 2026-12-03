export function fieldProblem(name:string, value:string, validity:Pick<ValidityState,"badInput"|"typeMismatch"|"patternMismatch">, required:boolean, min:number, max:number) {
  const label:Record<string,string>={display_name:"your name",email:"your email address",password:"your password",title:"a task title",name:"a project name",project:"a project",priority:"a priority",status:"a status"};
  if(validity.badInput) return name==="deadline"?"Enter a valid due date.":"Check this value.";
  if(required && !(name==="password"?value:value.trim())) return "Enter "+(label[name]??"a value")+".";
  if(validity.typeMismatch && name==="email") return "Enter an email address like name@example.com.";
  if(min>0 && value.length<min) return "Use at least "+min+" characters.";
  if(max>0 && value.length>max) return "Use "+max+" characters or fewer.";
  if(validity.patternMismatch || (name==="deadline" && value && !/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value))) return "Enter a valid "+(name==="deadline"?"due date":"value")+".";
  return "";
}
