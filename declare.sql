declare
 vt varchar(10);
  sphno int;
begin
  sphno:=&sphno;
  vt:=f20(sphno);
  dbms_output.put_line('your searching address');
  dbms_output.put_line(vt);
Exception
  when no_data_found then
  dbms_output.put_line('phone number not found');
end;
/
