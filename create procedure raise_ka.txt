create procedure raise_ka
is
begin
update emp6 set salary=salary*10/100;
end;