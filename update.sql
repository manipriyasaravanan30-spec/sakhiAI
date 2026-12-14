create trigger uptri
after update on voter
for each row
declare
vuser varchar(10);
begin 
select user into vuser from dual;
insert into upd_details(v_id,updated,updateby)values(:old.v_id,sysdate,vuser);
end;