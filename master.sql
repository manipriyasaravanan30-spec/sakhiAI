declare
magcode number(5);
magname varchar(10);
publisher varchar(10);
magtype varchar(10);
prize number(5);
begin
magcode:=&magcode;
magname:=&magname;
publisher:=&publisher;
magtype:=&magtype;
prize:=&prize;
insert into masterbook values(magcode,magname,publisher,magtype,prize);
end;
/