declare
vt varchar(10);
sphoneno int;
begin
sphoneno:=&sphoneno;
vt:=f6(sphoneno);
dbms_output.put_line('your searching address');
dbms_output.put_line(vt);
exception
when no_data_found then
dbms_output.put_line('phone number not found');
end;
